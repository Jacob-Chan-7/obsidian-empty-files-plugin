import { App, Modal, Notice, Plugin, TFile, MarkdownView } from 'obsidian';

export default class MyPlugin extends Plugin {
	async onload() {
		// This creates an icon in the left ribbon.
		const ribbonIconEl = this.addRibbonIcon('file-scan', 'Empty Files Plugin', (_evt: MouseEvent) => {
			// Called when the user clicks the icon.
			void this.showEmptyFiles();
		});
		// Perform additional things with the ribbon
		ribbonIconEl.addClass('my-plugin-ribbon-class');
	}

	onunload() {

	}

	/**
	 * 判断文件是否“逻辑上为空”：
	 * - 完全空 / 只有空白字符
	 * - 或者只有 YAML front matter（--- 开始，--- 结束），没有正文
	 */
	private isEffectivelyEmpty(content: string): boolean {
		const trimmed = content.trim();
		if (trimmed.length === 0) return true;

		// 只包含 front matter 的情况：
		// ---
		// title: xxx
		// ---
		// [可能还有空行/空白]
		if (trimmed.startsWith('---')) {
			// 找到 front matter 结束标记所在行
			const endIndex = trimmed.indexOf('\n---', 3);
			if (endIndex !== -1) {
				const afterFrontMatter = trimmed.slice(endIndex + '\n---'.length);
				if (afterFrontMatter.trim().length === 0) {
					return true;
				}
			}
		}

		return false;
	}

	// 扫描所有 markdown 文件，找出“逻辑上为空”的文件，并在弹窗中列出。
	private async showEmptyFiles() {
		const markdownFiles = this.app.vault.getMarkdownFiles();

		const emptyFiles: TFile[] = [];
		for (const file of markdownFiles) {
			const content = await this.app.vault.read(file);
			if (this.isEffectivelyEmpty(content)) {
				emptyFiles.push(file);
			}
		}

		const emptyReferences: EmptyReferenceInfo[] = [];
		const { metadataCache } = this.app;

		for (const file of markdownFiles) {
			const cache = metadataCache.getFileCache(file);
			if (!cache) continue;

			const links = cache.links ?? [];
			const embeds = cache.embeds ?? [];
			const allLinks = [...links, ...embeds];

			for (const l of allLinks) {
				const target = metadataCache.getFirstLinkpathDest(l.link, file.path);
				if (!target) {
					emptyReferences.push({
						from: file,
						linkText: l.link,
						line: l.position?.start.line ?? 0,
					});
				}
			}
		}

		if (emptyFiles.length === 0 && emptyReferences.length === 0) {
			new Notice('No empty files or empty references found.');
			return;
		}

		new EmptyFilesModal(this.app, emptyFiles, emptyReferences).open();
	}
}

interface EmptyReferenceInfo {
	from: TFile;
	linkText: string;
	line: number;
}

class EmptyFilesModal extends Modal {
	private files: TFile[];
	private emptyReferences: EmptyReferenceInfo[];

	constructor(app: App, files: TFile[], emptyReferences: EmptyReferenceInfo[]) {
		super(app);
		this.files = files;
		this.emptyReferences = emptyReferences;
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.empty();

		contentEl.createEl('h2', { text: 'Empty files' });

		const listEl = contentEl.createEl('ul');
		for (const file of this.files) {
			const itemEl = listEl.createEl('li');
			const linkEl = itemEl.createEl('a', {
				text: file.path,
				href: '#',
			});

			linkEl.onclick = async (evt) => {
				evt.preventDefault();
				const { workspace } = this.app;

				// Try to reuse an existing leaf that already has this file open
				let leaf = workspace.getLeavesOfType('markdown').find((l) => {
					const view = l.view as MarkdownView;
					return view.file?.path === file.path;
				});

				// If not found, open in a new leaf
				if (!leaf) {
					leaf = workspace.getLeaf(true);
					await leaf.openFile(file);
				} else {
					workspace.setActiveLeaf(leaf);
				}

				this.close();
			};
		}

		contentEl.createEl('h2', { text: 'Empty references' });

		if (this.emptyReferences.length === 0) {
			contentEl.createEl('p', { text: 'No empty references found.' });
		} else {
			const refListEl = contentEl.createEl('ul');
			for (const ref of this.emptyReferences) {
				const itemEl = refListEl.createEl('li');

				// 来源文件链接：点击后打开文件并定位到引用所在行
				const fromLinkEl = itemEl.createEl('a', {
					text: ref.from.path,
					href: '#',
				});

				fromLinkEl.onclick = async (evt) => {
					evt.preventDefault();
					const { workspace } = this.app;

					// 优先查找是否已经有面板打开了该文件
					let leaf = workspace.getLeavesOfType('markdown').find((l) => {
						const view = l.view as MarkdownView;
						return view.file?.path === ref.from.path;
					});

					// 如果没有，则新建一个 leaf
					if (!leaf) {
						leaf = workspace.getLeaf(true);
						await leaf.openFile(ref.from);
					} else {
						workspace.setActiveLeaf(leaf);
					}

					const view = leaf.view as MarkdownView | undefined;
					if (view) {
						const line = ref.line ?? 0;
						view.editor.setCursor({ line, ch: 0 });
						view.editor.scrollIntoView(
							{ from: { line, ch: 0 }, to: { line: line + 1, ch: 0 } },
							true
						);
					}
					this.close();
				};

				itemEl.appendText(' -> ');

				// 可点击的空引用链接：点击后创建/打开目标文件
				const linkEl = itemEl.createEl('a', {
					text: ref.linkText,
					href: '#',
				});

				linkEl.onclick = (evt) => {
					evt.preventDefault();
					this.app.workspace.openLinkText(ref.linkText, ref.from.path, true);
					this.close();
				};
			}
		}
	}

	onClose() {
		const { contentEl } = this;
		contentEl.empty();
	}
}
