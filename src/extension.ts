import * as vscode from "vscode";
import fetch from "node-fetch";
import * as cheerio from "cheerio";
import TurndownService from "turndown";

export function activate(context: vscode.ExtensionContext) {
  const disposable = vscode.commands.registerCommand("fetch-article.fetch", async () => {
    const url = await vscode.window.showInputBox({
      prompt: "Enter a webpage URL",
      placeHolder: "https://example.com/article",
      validateInput: (val) => (val.startsWith("http") ? null : "Please enter a valid URL"),
    });

    if (!url) return;

    vscode.window.withProgress(
      { location: vscode.ProgressLocation.Notification, title: `Fetching ${url}`, cancellable: false },
      async () => {
        try {
          const response = await fetch(url);
          const html = await response.text();

          // Parse and extract
          const $ = cheerio.load(html);
          const article = $("article").html() || $("body").html() || "";
          
          // Convert HTML → Markdown
          const turndownService = new TurndownService({
            headingStyle: "atx",
            codeBlockStyle: "fenced",
          });
          const markdown = turndownService.turndown(article);

          const doc = await vscode.workspace.openTextDocument({
            content: markdown,
            language: "markdown",
          });
          await vscode.window.showTextDocument(doc);
        } catch (err: any) {
          vscode.window.showErrorMessage(`Error: ${err.message}`);
        }
      }
    );
  });

  context.subscriptions.push(disposable);
}

export function deactivate() {}
