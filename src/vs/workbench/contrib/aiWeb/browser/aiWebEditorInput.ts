/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { URI } from '../../../../base/common/uri.js';
import { Schemas } from '../../../../base/common/network.js';
import { EditorInput } from '../../../common/editor/editorInput.js';
import { EditorInputCapabilities, Verbosity } from '../../../common/editor.js';
import { ThemeIcon } from '../../../../base/common/themables.js';
import { Codicon } from '../../../../base/common/codicons.js';

export class AIWebEditorInput extends EditorInput {

	static readonly TypeID: string = 'workbench.input.aiWeb';
	static readonly EditorID: string = 'workbench.editor.aiWeb';

	private static _counter = 0;

	private readonly _id: number;
	readonly resource: URI;

	constructor() {
		super();
		this._id = AIWebEditorInput._counter++;
		this.resource = URI.from({
			scheme: Schemas.untitled,
			path: `AI Web Browser ${this._id}`
		});
	}

	override get typeId(): string {
		return AIWebEditorInput.TypeID;
	}

	override get editorId(): string {
		return AIWebEditorInput.EditorID;
	}

	override get capabilities(): EditorInputCapabilities {
		return EditorInputCapabilities.Readonly | EditorInputCapabilities.Singleton;
	}

	override getName(): string {
		return 'AI Web Browser';
	}

	override getIcon(): ThemeIcon {
		return Codicon.globe;
	}

	override getTitle(_verbosity?: Verbosity): string {
		return this.getName();
	}

	override matches(otherInput: unknown): boolean {
		if (!(otherInput instanceof AIWebEditorInput)) {
			return false;
		}
		return otherInput._id === this._id;
	}
}

