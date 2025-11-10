/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { localize } from '../../../../nls.js';
import { SyncDescriptor } from '../../../../platform/instantiation/common/descriptors.js';
import { Registry } from '../../../../platform/registry/common/platform.js';
import { EditorPaneDescriptor, IEditorPaneRegistry } from '../../../browser/editor.js';
import { EditorExtensions } from '../../../common/editor.js';
import { AIWebEditorInput } from './aiWebEditorInput.js';
import { AIWebEditorPane } from './aiWebEditorPane.js';
import { registerAction2, Action2 } from '../../../../platform/actions/common/actions.js';
import { IEditorService } from '../../../services/editor/common/editorService.js';
import { ServicesAccessor } from '../../../../platform/instantiation/common/instantiation.js';
import { Categories } from '../../../../platform/action/common/actionCommonCategories.js';
import { IConfigurationRegistry, Extensions as ConfigurationExtensions } from '../../../../platform/configuration/common/configurationRegistry.js';

// Register the editor pane
Registry.as<IEditorPaneRegistry>(EditorExtensions.EditorPane).registerEditorPane(
	EditorPaneDescriptor.create(
		AIWebEditorPane,
		AIWebEditorPane.ID,
		localize('aiWebEditor', "AI Web Browser")
	),
	[
		new SyncDescriptor(AIWebEditorInput)
	]
);

// Register a command to open the AI Web Browser
class OpenAIWebBrowserAction extends Action2 {
	constructor() {
		super({
			id: 'workbench.action.openAIWebBrowser',
			title: {
				value: localize('openAIWebBrowser', "Open AI Web Browser"),
				original: 'Open AI Web Browser'
			},
			category: Categories.View,
			f1: true
		});
	}

	async run(accessor: ServicesAccessor): Promise<void> {
		const editorService = accessor.get(IEditorService);
		const input = new AIWebEditorInput();
		await editorService.openEditor(input);
	}
}

registerAction2(OpenAIWebBrowserAction);

// Register configuration
const configurationRegistry = Registry.as<IConfigurationRegistry>(ConfigurationExtensions.Configuration);
configurationRegistry.registerConfiguration({
	id: 'aiWeb',
	title: localize('aiWebConfigurationTitle', "AI Web Browser"),
	type: 'object',
	properties: {
		'aiWeb.googleAiApiKey': {
			type: 'string',
			default: '',
			markdownDescription: localize('aiWeb.googleAiApiKey', "Google AI Studio API key for the chat assistant. Get your key from https://aistudio.google.com/app/apikey"),
			scope: 5 // User scope
		}
	}
});

