import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

export function activate(context: vscode.ExtensionContext) {
  const cmd = vscode.commands.registerCommand('tetris.start', () => {
    TetrisPanel.createOrShow(context.extensionUri);
  });
  context.subscriptions.push(cmd);
}

export function deactivate() {}

class TetrisPanel {
  static currentPanel: TetrisPanel | undefined;
  static readonly viewType = 'tetris';

  private readonly _panel: vscode.WebviewPanel;
  private readonly _extensionUri: vscode.Uri;
  private _disposables: vscode.Disposable[] = [];

  static createOrShow(extensionUri: vscode.Uri) {
    const column = vscode.window.activeTextEditor
      ? vscode.window.activeTextEditor.viewColumn
      : undefined;

    if (TetrisPanel.currentPanel) {
      TetrisPanel.currentPanel._panel.reveal(column);
      return;
    }

    const panel = vscode.window.createWebviewPanel(
      TetrisPanel.viewType,
      'Tetris',
      column || vscode.ViewColumn.One,
      {
        enableScripts: true,
        localResourceRoots: [vscode.Uri.joinPath(extensionUri, 'media')],
        retainContextWhenHidden: true,
      }
    );

    TetrisPanel.currentPanel = new TetrisPanel(panel, extensionUri);
  }

  private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri) {
    this._panel = panel;
    this._extensionUri = extensionUri;
    this._panel.webview.html = this._getHtml();
    this._panel.onDidDispose(() => this.dispose(), null, this._disposables);
  }

  private _getHtml(): string {
    const htmlPath = path.join(this._extensionUri.fsPath, 'media', 'tetris.html');
    return fs.readFileSync(htmlPath, 'utf8');
  }

  dispose() {
    TetrisPanel.currentPanel = undefined;
    this._panel.dispose();
    while (this._disposables.length) {
      this._disposables.pop()?.dispose();
    }
  }
}
