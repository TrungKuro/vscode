/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as dom from '../../../../base/browser/dom.js';
import { CancellationToken } from '../../../../base/common/cancellation.js';
import { IEditorOptions } from '../../../../platform/editor/common/editor.js';
import { IThemeService } from '../../../../platform/theme/common/themeService.js';
import { EditorPane } from '../../../browser/parts/editor/editorPane.js';
import { ITelemetryService } from '../../../../platform/telemetry/common/telemetry.js';
import { IStorageService } from '../../../../platform/storage/common/storage.js';
import { IEditorOpenContext } from '../../../common/editor.js';
import { AIWebEditorInput } from './aiWebEditorInput.js';
import { IEditorGroup } from '../../../services/editor/common/editorGroupsService.js';
import { SplitView, Sizing, Orientation } from '../../../../base/browser/ui/splitview/splitview.js';
import { DisposableStore } from '../../../../base/common/lifecycle.js';
import { INotificationService } from '../../../../platform/notification/common/notification.js';
import { Event } from '../../../../base/common/event.js';
import { IConfigurationService } from '../../../../platform/configuration/common/configuration.js';
import { isWeb } from '../../../../base/common/platform.js';

export class AIWebEditorPane extends EditorPane {

	static readonly ID = AIWebEditorInput.EditorID;

	private container?: HTMLElement;
	private splitView?: SplitView;
	private browserContainer?: HTMLElement;
	private chatContainer?: HTMLElement;
	private webviewElement?: HTMLWebViewElement;
	private chatMessages: Array<{ role: 'user' | 'assistant'; content: string }> = [];
	private readonly disposables = this._register(new DisposableStore());
	private currentUrl: string = '';

	constructor(
		group: IEditorGroup,
		@ITelemetryService telemetryService: ITelemetryService,
		@IThemeService themeService: IThemeService,
		@IStorageService storageService: IStorageService,
		@INotificationService private readonly notificationService: INotificationService,
		@IConfigurationService private readonly configurationService: IConfigurationService,
	) {
		super(AIWebEditorPane.ID, group, telemetryService, themeService, storageService);
	}

	protected override createEditor(parent: HTMLElement): void {
		this.container = parent;
		parent.style.overflow = 'hidden';

		// Create split view with 80/20 split
		this.splitView = new SplitView(parent, {
			orientation: Orientation.HORIZONTAL,
			proportionalLayout: true
		});

		// Left panel: Browser
		this.browserContainer = this.createBrowserPanel();
		this.splitView.addView({
			element: this.browserContainer,
			minimumSize: 200,
			maximumSize: Number.POSITIVE_INFINITY,
			onDidChange: Event.None,
			layout: (size: number) => {
				if (this.browserContainer) {
					this.browserContainer.style.width = `${size}px`;
				}
			}
		}, Sizing.Distribute);

		// Right panel: Chat
		this.chatContainer = this.createChatPanel();
		this.splitView.addView({
			element: this.chatContainer,
			minimumSize: 200,
			maximumSize: Number.POSITIVE_INFINITY,
			onDidChange: Event.None,
			layout: (size: number) => {
				if (this.chatContainer) {
					this.chatContainer.style.width = `${size}px`;
				}
			}
		}, Sizing.Distribute);

		// Set initial sizes: 80% and 20%
		const totalWidth = parent.clientWidth;
		this.splitView.resizeView(0, totalWidth * 0.8);
		this.splitView.resizeView(1, totalWidth * 0.2);
	}

	private createBrowserPanel(): HTMLElement {
		const container = dom.$('.ai-web-browser-panel');
		container.style.height = '100%';
		container.style.display = 'flex';
		container.style.flexDirection = 'column';

		// URL input box
		const urlContainer = dom.$('.url-input-container');
		urlContainer.style.padding = '8px';
		urlContainer.style.display = 'flex';
		urlContainer.style.gap = '8px';
		urlContainer.style.borderBottom = '1px solid var(--vscode-panel-border)';

		const urlInput = dom.$('input') as HTMLInputElement;
		urlInput.type = 'text';
		urlInput.placeholder = 'Enter URL (e.g., https://vnexpress.net)';
		urlInput.style.flex = '1';
		urlInput.style.padding = '6px 8px';
		urlInput.style.backgroundColor = 'var(--vscode-input-background)';
		urlInput.style.color = 'var(--vscode-input-foreground)';
		urlInput.style.border = '1px solid var(--vscode-input-border)';
		urlInput.style.outline = 'none';
		urlInput.value = '';

		const loadButton = dom.$('button') as HTMLButtonElement;
		loadButton.textContent = 'Load';
		loadButton.style.padding = '6px 12px';
		loadButton.style.backgroundColor = 'var(--vscode-button-background)';
		loadButton.style.color = 'var(--vscode-button-foreground)';
		loadButton.style.border = 'none';
		loadButton.style.cursor = 'pointer';

		urlContainer.appendChild(urlInput);
		urlContainer.appendChild(loadButton);

		// Browser view container
		const browserView = dom.$('.browser-view');
		browserView.style.flex = '1';
		browserView.style.overflow = 'hidden';
		browserView.style.position = 'relative';
		browserView.style.backgroundColor = 'var(--vscode-editor-background)';

		// Create webview for Electron only (web version not supported due to CSP)
		if (!isWeb) {
			// Use webview tag in Electron
			this.webviewElement = document.createElement('webview') as HTMLWebViewElement;
			this.webviewElement.style.width = '100%';
			this.webviewElement.style.height = '100%';
			this.webviewElement.style.border = 'none';
			// Security settings
			this.webviewElement.setAttribute('nodeintegration', 'false');
			this.webviewElement.setAttribute('contextIsolation', 'true');
			this.webviewElement.setAttribute('sandbox', 'true');
			this.webviewElement.setAttribute('allowpopups', 'true'); // Allow dynamic content
			this.webviewElement.setAttribute('partition', 'persist:aiwebbrowser');
			// Don't auto-load - wait for user to click Load button

			// Loading state handlers
			this.webviewElement.addEventListener('did-start-loading', () => {
				loadButton.textContent = 'Loading...';
				loadButton.disabled = true;
				loadButton.style.opacity = '0.6';
				loadButton.style.cursor = 'wait';
			});

			this.webviewElement.addEventListener('did-stop-loading', () => {
				loadButton.textContent = 'Load';
				loadButton.disabled = false;
				loadButton.style.opacity = '1';
				loadButton.style.cursor = 'pointer';
			});

			// Error handling - ignore ad/tracker errors
			this.webviewElement.addEventListener('did-fail-load', (event: unknown) => {
				const loadEvent = event as { errorCode: number; errorDescription: string; validatedURL: string };
				// Ignore common ad/tracker errors:
				// -3: ERR_ABORTED (normal cancellation)
				// -105: ERR_NAME_NOT_RESOLVED (ad blockers)
				// -106: ERR_INTERNET_DISCONNECTED
				// -102: ERR_CONNECTION_REFUSED (blocked ads/trackers)
				const ignoredErrors = [-3, -102, -105, -106];

				// Only show error for main frame failures, not subresources (ads/trackers)
				if (!ignoredErrors.includes(loadEvent.errorCode)) {
					// Check if it's the main URL or a subresource
					const isMainFrame = loadEvent.validatedURL === this.webviewElement?.src;
					if (isMainFrame) {
						this.notificationService.error(`Failed to load: ${loadEvent.errorDescription}`);
						// Reset button state on error
						loadButton.textContent = 'Load';
						loadButton.disabled = false;
						loadButton.style.opacity = '1';
						loadButton.style.cursor = 'pointer';
					}
					// Silently ignore subresource (ad/tracker) failures
				}
			});

			// Console message handler - suppress ad/tracker warnings
			this.webviewElement.addEventListener('console-message', (event: unknown) => {
				const consoleEvent = event as { level: number; message: string };
				// Level 2 = error, but we ignore ad/tracker console errors
				if (consoleEvent.level === 2 && (
					consoleEvent.message.includes('ERR_BLOCKED_BY_CLIENT') ||
					consoleEvent.message.includes('ERR_CONNECTION_REFUSED') ||
					consoleEvent.message.includes('X-Frame-Options')
				)) {
					// Silently ignore ad/tracker console errors
					return;
				}
			});

			// Track navigation to update current URL (for chat context)
			this.webviewElement.addEventListener('did-navigate', (event: unknown) => {
				const navEvent = event as { url: string };
				if (navEvent.url) {
					this.currentUrl = navEvent.url;
					urlInput.value = navEvent.url;
				}
			});

			// Track in-page navigation (links clicked)
			this.webviewElement.addEventListener('did-navigate-in-page', (event: unknown) => {
				const navEvent = event as { url: string };
				if (navEvent.url) {
					this.currentUrl = navEvent.url;
					urlInput.value = navEvent.url;
				}
			});

			browserView.appendChild(this.webviewElement);
		} else {
			// Web version - show message
			const message = dom.$('div');
			message.style.display = 'flex';
			message.style.alignItems = 'center';
			message.style.justifyContent = 'center';
			message.style.height = '100%';
			message.style.color = 'var(--vscode-foreground)';
			message.style.textAlign = 'center';
			message.style.padding = '20px';
			message.textContent = 'Browser view is only available in Electron desktop version. Please run ./scripts/code.sh instead of code-web.sh';
			browserView.appendChild(message);
		}

		// Load button click handler
		loadButton.onclick = () => {
			const url = urlInput.value.trim();
			if (!url) {
				this.notificationService.warn('Please enter a valid URL');
				return;
			}

			let fullUrl = url;
			if (!url.startsWith('http://') && !url.startsWith('https://')) {
				fullUrl = 'https://' + url;
			}

			if (this.webviewElement) {
				this.currentUrl = fullUrl;
				this.webviewElement.src = fullUrl;
				this.notificationService.info(`Loading ${fullUrl}...`);
			} else {
				this.notificationService.warn('Browser view is only available in Electron desktop version');
			}
		};

		// Enter key to load
		urlInput.onkeydown = (e) => {
			if (e.key === 'Enter') {
				loadButton.click();
			}
		};

		container.appendChild(urlContainer);
		container.appendChild(browserView);

		return container;
	}

	private createChatPanel(): HTMLElement {
		const container = dom.$('.ai-web-chat-panel');
		container.style.height = '100%';
		container.style.display = 'flex';
		container.style.flexDirection = 'column';
		container.style.backgroundColor = 'var(--vscode-editor-background)';

		// Header
		const header = dom.$('.chat-header');
		header.style.padding = '8px';
		header.style.borderBottom = '1px solid var(--vscode-panel-border)';
		header.style.fontWeight = 'bold';
		header.textContent = 'Chat Assistant';

		// Messages container
		const messagesContainer = dom.$('.chat-messages');
		messagesContainer.style.flex = '1';
		messagesContainer.style.overflowY = 'auto';
		messagesContainer.style.padding = '8px';
		messagesContainer.style.display = 'flex';
		messagesContainer.style.flexDirection = 'column';
		messagesContainer.style.gap = '8px';

		// Input container
		const inputContainer = dom.$('.chat-input-container');
		inputContainer.style.padding = '8px';
		inputContainer.style.borderTop = '1px solid var(--vscode-panel-border)';
		inputContainer.style.display = 'flex';
		inputContainer.style.flexDirection = 'column';
		inputContainer.style.gap = '8px';

		const chatInput = dom.$('textarea') as HTMLTextAreaElement;
		chatInput.placeholder = 'Ask about the page...';
		chatInput.style.width = '100%';
		chatInput.style.minHeight = '60px';
		chatInput.style.padding = '6px 8px';
		chatInput.style.backgroundColor = 'var(--vscode-input-background)';
		chatInput.style.color = 'var(--vscode-input-foreground)';
		chatInput.style.border = '1px solid var(--vscode-input-border)';
		chatInput.style.outline = 'none';
		chatInput.style.resize = 'vertical';
		chatInput.style.fontFamily = 'var(--vscode-font-family)';

		const sendButton = dom.$('button') as HTMLButtonElement;
		sendButton.textContent = 'Send';
		sendButton.style.padding = '6px 12px';
		sendButton.style.backgroundColor = 'var(--vscode-button-background)';
		sendButton.style.color = 'var(--vscode-button-foreground)';
		sendButton.style.border = 'none';
		sendButton.style.cursor = 'pointer';
		sendButton.style.alignSelf = 'flex-end';

		inputContainer.appendChild(chatInput);
		inputContainer.appendChild(sendButton);

		// Send message handler
		const sendMessage = async () => {
			const message = chatInput.value.trim();
			if (!message) {
				return;
			}

			// Add user message to UI
			this.addMessageToUI(messagesContainer, 'user', message);
			chatInput.value = '';

			// Get response from OpenAI
			try {
				const response = await this.getAIResponse(message);
				this.addMessageToUI(messagesContainer, 'assistant', response);
			} catch (error) {
				this.addMessageToUI(messagesContainer, 'assistant', `Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
			}
		};

		sendButton.onclick = sendMessage;
		chatInput.onkeydown = (e) => {
			if (e.key === 'Enter' && !e.shiftKey) {
				e.preventDefault();
				sendMessage();
			}
		};

		container.appendChild(header);
		container.appendChild(messagesContainer);
		container.appendChild(inputContainer);

		return container;
	}

	private addMessageToUI(container: HTMLElement, role: 'user' | 'assistant', content: string): void {
		const messageDiv = dom.$('.chat-message');
		messageDiv.style.padding = '8px';
		messageDiv.style.borderRadius = '4px';
		messageDiv.style.backgroundColor = role === 'user'
			? 'var(--vscode-inputValidation-infoBorder)'
			: 'var(--vscode-editor-hoverHighlightBackground)';
		messageDiv.style.wordWrap = 'break-word';

		const roleLabel = dom.$('strong');
		roleLabel.textContent = role === 'user' ? 'You: ' : 'Assistant: ';

		const contentSpan = dom.$('span');
		contentSpan.textContent = content;
		contentSpan.style.whiteSpace = 'pre-wrap';

		messageDiv.appendChild(roleLabel);
		messageDiv.appendChild(contentSpan);
		container.appendChild(messageDiv);

		// Scroll to bottom
		container.scrollTop = container.scrollHeight;
	}

	private async getAIResponse(message: string): Promise<string> {
		this.chatMessages.push({ role: 'user', content: message });

		// Get API key from configuration
		const apiKey = this.configurationService.getValue<string>('aiWeb.googleAiApiKey');

		if (!apiKey) {
			return 'Error: Google AI API key not configured.\n\nPlease add your API key to VSCode settings:\n1. Open Settings (Cmd+,)\n2. Search for "aiWeb.googleAiApiKey"\n3. Get your key from: https://aistudio.google.com/app/apikey\n4. Enter your API key\n\nOr add to settings.json:\n{\n  "aiWeb.googleAiApiKey": "your-api-key-here"\n}';
		}

		try {
			// Build conversation for Gemini API v1beta
			// Simple format without roles - just parts array
			const contents = [];

			// Check if user is asking about the current webpage
			const isAskingAboutWebpage = /\b(this|the|current|that)\s+(page|site|website|webpage|url|link|article)\b|summarize|explain|what is|tell me about|describe/i.test(message);

			// Build conversation history
			// System instruction with optional URL context
			const systemMessage = 'You are a helpful assistant that answers questions about web pages. Be concise and informative.';
			const urlContext = (isAskingAboutWebpage && this.currentUrl)
				? `\n\nContext: The user is currently viewing this webpage: ${this.currentUrl}`
				: '';

			const allMessages = [
				systemMessage + urlContext,
				...this.chatMessages.map(msg => msg.content)
			];

			// Gemini v1beta format: just parts array
			contents.push({
				parts: allMessages.map(text => ({ text }))
			});

			// Google AI Studio (Gemini) API v1beta endpoint with gemini-2.5-flash
			const response = await fetch(
				`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`,
				{
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						'x-goog-api-key': apiKey,
					},
					body: JSON.stringify({
						contents: contents
					})
				}
			);

			if (!response.ok) {
				const errorData = await response.json().catch(() => ({}));
				throw new Error(`API request failed: ${response.status} ${response.statusText}. ${JSON.stringify(errorData)}`);
			}

			const data = await response.json();
			const assistantMessage = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response received';

			this.chatMessages.push({ role: 'assistant', content: assistantMessage });

			return assistantMessage;
		} catch (error) {
			console.error('Google AI API error:', error);
			throw error;
		}
	}

	override async setInput(input: AIWebEditorInput, options: IEditorOptions | undefined, context: IEditorOpenContext, token: CancellationToken): Promise<void> {
		await super.setInput(input, options, context, token);
		// Additional setup if needed
	}

	override clearInput(): void {
		super.clearInput();
		this.chatMessages = [];
	}

	override focus(): void {
		super.focus();
		if (this.browserContainer && this.browserContainer.firstElementChild) {
			const urlContainer = this.browserContainer.firstElementChild;
			if (urlContainer.firstElementChild && dom.isHTMLElement(urlContainer.firstElementChild) && urlContainer.firstElementChild.tagName === 'INPUT') {
				(urlContainer.firstElementChild as HTMLInputElement).focus();
			}
		}
	}

	override layout(dimension: dom.Dimension): void {
		if (this.splitView && this.container) {
			this.splitView.layout(dimension.width);
			this.container.style.height = `${dimension.height}px`;

			// Update split view sizes to maintain 80/20 ratio
			this.splitView.resizeView(0, dimension.width * 0.8);
			this.splitView.resizeView(1, dimension.width * 0.2);
		}
	}

	override dispose(): void {
		this.disposables.dispose();
		if (this.splitView) {
			this.splitView.dispose();
		}
		super.dispose();
	}
}

// Type definition for webview element
interface HTMLWebViewElement extends HTMLElement {
	src: string;
}

