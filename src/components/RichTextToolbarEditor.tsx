import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code2,
  Copy,
  Eraser,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  Maximize2,
  Minimize2,
  Quote,
  Redo2,
  RemoveFormatting,
  Scissors,
  Strikethrough,
  Subscript,
  Superscript,
  Underline,
  Undo2,
} from 'lucide-react';
import {useRef, useState} from 'react';

interface RichTextToolbarEditorProps {
  id: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  helperText?: string;
  rows?: number;
  maxLength?: number;
  lang?: 'vi' | 'en';
}

export function RichTextToolbarEditor({
  id,
  label,
  value,
  onChange,
  placeholder,
  helperText,
  rows = 5,
  maxLength = 2000,
  lang = 'vi',
}: RichTextToolbarEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [future, setFuture] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [showPlainPreview, setShowPlainPreview] = useState(false);
  const [textAlign, setTextAlign] = useState<
    'left' | 'center' | 'right' | 'justify'
  >('left');
  const [fontSize, setFontSize] = useState('14');
  const [fontFamily, setFontFamily] = useState('Arial');
  const [copiedNotice, setCopiedNotice] = useState(false);

  const commitChange = (next: string) => {
    const capped = maxLength ? next.slice(0, maxLength) : next;
    setHistory((prev) => [...prev.slice(-24), value]);
    setFuture([]);
    onChange(capped);
  };

  const applySelectionTransform = (
    transform: (selected: string) => {
      text: string;
      selectStartOffset?: number;
      selectEndOffset?: number;
    },
  ) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end);
    const result = transform(selected);
    const next = value.slice(0, start) + result.text + value.slice(end);
    commitChange(next);
    window.requestAnimationFrame(() => {
      const target = textareaRef.current;
      if (!target) return;
      target.focus();
      const selStart = start + (result.selectStartOffset ?? result.text.length);
      const selEnd = start + (result.selectEndOffset ?? result.text.length);
      target.setSelectionRange(selStart, selEnd);
    });
  };

  const wrap = (prefix: string, suffix: string, fallback: string) => {
    applySelectionTransform((selected) => {
      const inner = selected || fallback;
      return {
        text: `${prefix}${inner}${suffix}`,
        selectStartOffset: prefix.length,
        selectEndOffset: prefix.length + inner.length,
      };
    });
  };

  const prefixLines = (makePrefix: (idx: number) => string) => {
    applySelectionTransform((selected) => {
      const content = selected || (lang === 'en' ? 'Line item' : 'Nội dung mục');
      const lines = content.split('\n');
      const formatted = lines
        .map((line, i) => `${makePrefix(i)}${line}`)
        .join('\n');
      return {
        text: formatted,
        selectStartOffset: 0,
        selectEndOffset: formatted.length,
      };
    });
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setFuture((prev) => [value, ...prev.slice(0, 24)]);
    onChange(previous);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((prev) => prev.slice(1));
    setHistory((prev) => [...prev.slice(-24), value]);
    onChange(next);
  };

  const handleCopy = async () => {
    try {
      const el = textareaRef.current;
      const selected =
        el && el.selectionEnd > el.selectionStart
          ? value.slice(el.selectionStart, el.selectionEnd)
          : value;
      await navigator.clipboard.writeText(selected);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 1200);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  const handleCut = async () => {
    const el = textareaRef.current;
    if (!el || el.selectionEnd <= el.selectionStart) return;
    const selected = value.slice(el.selectionStart, el.selectionEnd);
    try {
      await navigator.clipboard.writeText(selected);
    } catch {
      // Ignore clipboard failure
    }
    applySelectionTransform(() => ({text: '', selectStartOffset: 0, selectEndOffset: 0}));
  };

  const handleStripFormatting = () => {
    const cleaned = value
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/__(.*?)__/g, '$1')
      .replace(/~~(.*?)~~/g, '$1')
      .replace(/^\s*(#{1,3}|>|[-*•]|\d+\.)\s+/gm, '');
    commitChange(cleaned);
  };

  const handleInsertLink = () => {
    applySelectionTransform((selected) => {
      const labelText = selected || (lang === 'en' ? 'Link text' : 'Tên liên kết');
      const snippet = `${labelText} (https://letrungthien.com)`;
      const urlStart = labelText.length + 2;
      return {
        text: snippet,
        selectStartOffset: urlStart,
        selectEndOffset: snippet.length - 1,
      };
    });
  };

  const handleBlockStyle = (styleValue: string) => {
    if (!styleValue) return;
    if (styleValue === 'h2') {
      prefixLines(() => '## ');
    } else if (styleValue === 'h3') {
      prefixLines(() => '### ');
    } else if (styleValue === 'quote') {
      prefixLines(() => '> ');
    } else if (styleValue === 'bullet') {
      prefixLines(() => '• ');
    } else if (styleValue === 'number') {
      prefixLines((i) => `${i + 1}. `);
    }
  };

  const toolBtn =
    'inline-flex items-center justify-center h-6 min-w-[24px] px-1 rounded-[2px] text-[#374151] hover:bg-[#E5E7EB] active:bg-[#D1D5DB] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed';

  const renderSafePreview = () => {
    const lines = value.split('\n');
    return (
      <div
        className="p-3 min-h-[120px] space-y-1.5 text-[#1F2937] bg-white overflow-y-auto"
        style={{
          fontFamily: fontFamily === 'Arial' ? 'Arial, sans-serif' : fontFamily,
          fontSize: `${fontSize}px`,
          textAlign,
        }}
      >
        {value.trim() ? (
          lines.map((rawLine, idx) => {
            const line = rawLine.trim();
            if (!line) return <div key={idx} className="h-2" />;
            if (line.startsWith('## ')) {
              return (
                <h3 key={idx} className="font-bold text-base text-[#1A261B]">
                  {line.slice(3)}
                </h3>
              );
            }
            if (line.startsWith('### ')) {
              return (
                <h4 key={idx} className="font-semibold text-sm text-[#1A261B]">
                  {line.slice(4)}
                </h4>
              );
            }
            if (line.startsWith('> ')) {
              return (
                <blockquote
                  key={idx}
                  className="pl-3 py-0.5 text-[#4B5563] italic bg-[#F9FAFB] rounded-r"
                >
                  {line.slice(2)}
                </blockquote>
              );
            }
            if (line.startsWith('• ') || line.startsWith('- ')) {
              return (
                <div key={idx} className="flex gap-2 pl-2">
                  <span>•</span>
                  <span>{line.slice(2)}</span>
                </div>
              );
            }
            return (
              <p key={idx} className="leading-relaxed whitespace-pre-wrap">
                {rawLine}
              </p>
            );
          })
        ) : (
          <p className="text-[#9CA3AF] italic">
            {placeholder ||
              (lang === 'en' ? 'No content yet.' : 'Chưa có nội dung.')}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-1" data-direct-edit-ui="true">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-[13px] font-semibold text-[#333333]"
        >
          {label}
        </label>
        <span className="text-[11px] text-[#6B7280] tabular-nums">
          {value.length}/{maxLength}
        </span>
      </div>

      <div className="border border-[#CFCFCF] rounded-[2px] bg-white overflow-hidden focus-within:border-[#3C8DBC]">
        {/* Toolbar matching classic CMS layout */}
        <div className="bg-[#F2F2F2] border-b border-[#CFCFCF] px-1.5 py-1 flex flex-col gap-1 select-none">
          {/* Row 1 */}
          <div className="flex flex-wrap items-center gap-0.5">
            <button
              type="button"
              onClick={() => setShowPlainPreview((v) => !v)}
              title={
                showPlainPreview
                  ? lang === 'en'
                    ? 'Edit text'
                    : 'Quay lại soạn thảo'
                  : lang === 'en'
                    ? 'Preview formatted text'
                    : 'Xem trước nội dung'
              }
              className={`inline-flex items-center gap-1 h-6 px-1.5 rounded-[2px] text-[11px] font-medium border cursor-pointer ${
                showPlainPreview
                  ? 'bg-[#DBEAFE] border-[#93C5FD] text-[#1D4ED8]'
                  : 'bg-[#F8F8F8] border-[#D1D5DB] text-[#374151] hover:bg-[#E5E7EB]'
              }`}
            >
              <Code2 className="w-3 h-3" aria-hidden="true" />
              <span>
                {showPlainPreview
                  ? lang === 'en'
                    ? 'Edit'
                    : 'Soạn thảo'
                  : lang === 'en'
                    ? 'Preview'
                    : 'Xem trước'}
              </span>
            </button>

            <span className="w-px h-4 bg-[#CFCFCF] mx-1" aria-hidden="true" />

            <button
              type="button"
              onClick={handleCut}
              title={lang === 'en' ? 'Cut selection' : 'Cắt đoạn chọn'}
              className={toolBtn}
            >
              <Scissors className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleCopy}
              title={
                copiedNotice
                  ? lang === 'en'
                    ? 'Copied!'
                    : 'Đã sao chép!'
                  : lang === 'en'
                    ? 'Copy'
                    : 'Sao chép'
              }
              className={toolBtn}
            >
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              title={lang === 'en' ? 'Undo' : 'Hoàn tác'}
              className={toolBtn}
            >
              <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={future.length === 0}
              title={lang === 'en' ? 'Redo' : 'Làm lại'}
              className={toolBtn}
            >
              <Redo2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <span className="w-px h-4 bg-[#CFCFCF] mx-1" aria-hidden="true" />

            <button
              type="button"
              onClick={() => prefixLines(() => '## ')}
              title={lang === 'en' ? 'Heading' : 'Tiêu đề phụ'}
              className={toolBtn}
            >
              <Heading2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() =>
                applySelectionTransform(() => ({
                  text: '\n---\n',
                  selectStartOffset: 5,
                  selectEndOffset: 5,
                }))
              }
              title={lang === 'en' ? 'Horizontal rule' : 'Đường phân cách'}
              className={`${toolBtn} text-[11px] font-bold`}
            >
              —
            </button>
            <button
              type="button"
              onClick={handleInsertLink}
              title={lang === 'en' ? 'Insert link' : 'Chèn liên kết'}
              className={toolBtn}
            >
              <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              title={
                expanded
                  ? lang === 'en'
                    ? 'Collapse editor'
                    : 'Thu gọn khung'
                  : lang === 'en'
                    ? 'Expand editor'
                    : 'Mở rộng khung'
              }
              className={`${toolBtn} ml-auto`}
            >
              {expanded ? (
                <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Row 2 */}
          <div className="flex flex-wrap items-center gap-0.5 border-t border-[#E5E7EB] pt-1">
            <button
              type="button"
              onClick={() => wrap('**', '**', lang === 'en' ? 'bold' : 'chữ đậm')}
              title={lang === 'en' ? 'Bold' : 'In đậm'}
              className={toolBtn}
            >
              <Bold className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => wrap('*', '*', lang === 'en' ? 'italic' : 'chữ nghiêng')}
              title={lang === 'en' ? 'Italic' : 'In nghiêng'}
              className={toolBtn}
            >
              <Italic className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() =>
                wrap('__', '__', lang === 'en' ? 'underlined' : 'gạch chân')
              }
              title={lang === 'en' ? 'Underline' : 'Gạch chân'}
              className={toolBtn}
            >
              <Underline className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() =>
                wrap('~~', '~~', lang === 'en' ? 'strikethrough' : 'gạch ngang')
              }
              title={lang === 'en' ? 'Strikethrough' : 'Gạch ngang'}
              className={toolBtn}
            >
              <Strikethrough className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => wrap('<sub>', '</sub>', '2')}
              title={lang === 'en' ? 'Subscript' : 'Chỉ số dưới'}
              className={toolBtn}
            >
              <Subscript className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => wrap('<sup>', '</sup>', '2')}
              title={lang === 'en' ? 'Superscript' : 'Chỉ số trên'}
              className={toolBtn}
            >
              <Superscript className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleStripFormatting}
              title={lang === 'en' ? 'Clear formatting' : 'Xóa định dạng'}
              className={toolBtn}
            >
              <RemoveFormatting className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <span className="w-px h-4 bg-[#CFCFCF] mx-1" aria-hidden="true" />

            <button
              type="button"
              onClick={() => prefixLines((i) => `${i + 1}. `)}
              title={lang === 'en' ? 'Numbered list' : 'Danh sách đánh số'}
              className={toolBtn}
            >
              <ListOrdered className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => prefixLines(() => '• ')}
              title={lang === 'en' ? 'Bulleted list' : 'Danh sách dấu chấm'}
              className={toolBtn}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => prefixLines(() => '> ')}
              title={lang === 'en' ? 'Quote' : 'Trích dẫn'}
              className={toolBtn}
            >
              <Quote className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <span className="w-px h-4 bg-[#CFCFCF] mx-1" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setTextAlign('left')}
              title={lang === 'en' ? 'Align left' : 'Căn trái'}
              className={`${toolBtn} ${textAlign === 'left' ? 'bg-[#E5E7EB]' : ''}`}
            >
              <AlignLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setTextAlign('center')}
              title={lang === 'en' ? 'Align center' : 'Căn giữa'}
              className={`${toolBtn} ${textAlign === 'center' ? 'bg-[#E5E7EB]' : ''}`}
            >
              <AlignCenter className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setTextAlign('right')}
              title={lang === 'en' ? 'Align right' : 'Căn phải'}
              className={`${toolBtn} ${textAlign === 'right' ? 'bg-[#E5E7EB]' : ''}`}
            >
              <AlignRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setTextAlign('justify')}
              title={lang === 'en' ? 'Justify' : 'Căn đều'}
              className={`${toolBtn} ${textAlign === 'justify' ? 'bg-[#E5E7EB]' : ''}`}
            >
              <AlignJustify className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <span className="w-px h-4 bg-[#CFCFCF] mx-1" aria-hidden="true" />

            <button
              type="button"
              onClick={() => commitChange('')}
              title={lang === 'en' ? 'Clear all text' : 'Xóa toàn bộ nội dung'}
              className={toolBtn}
            >
              <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Row 3: Dropdowns */}
          <div className="flex flex-wrap items-center gap-1.5 border-t border-[#E5E7EB] pt-1">
            <select
              aria-label={lang === 'en' ? 'Text style' : 'Kiểu chữ'}
              defaultValue=""
              onChange={(e) => {
                handleBlockStyle(e.target.value);
                e.currentTarget.value = '';
              }}
              className="h-6 px-1.5 text-[11px] bg-white border border-[#CFCFCF] rounded-[2px] text-[#374151] cursor-pointer"
            >
              <option value="">{lang === 'en' ? 'Style' : 'Kiểu'}</option>
              <option value="h2">{lang === 'en' ? 'Heading 2' : 'Tiêu đề lớn'}</option>
              <option value="h3">{lang === 'en' ? 'Heading 3' : 'Tiêu đề nhỏ'}</option>
              <option value="quote">{lang === 'en' ? 'Quote' : 'Trích dẫn'}</option>
              <option value="bullet">{lang === 'en' ? 'Bullet list' : 'Gạch đầu dòng'}</option>
              <option value="number">{lang === 'en' ? 'Numbered list' : 'Đánh số'}</option>
            </select>

            <select
              aria-label={lang === 'en' ? 'Font family' : 'Phông chữ'}
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value)}
              className="h-6 px-1.5 text-[11px] bg-white border border-[#CFCFCF] rounded-[2px] text-[#374151] cursor-pointer"
            >
              <option value="Arial">Arial</option>
              <option value="Helvetica, sans-serif">Helvetica</option>
              <option value="Georgia, serif">Georgia</option>
              <option value="Verdana, sans-serif">Verdana</option>
            </select>

            <select
              aria-label={lang === 'en' ? 'Font size' : 'Cỡ chữ'}
              value={fontSize}
              onChange={(e) => setFontSize(e.target.value)}
              className="h-6 px-1.5 text-[11px] bg-white border border-[#CFCFCF] rounded-[2px] text-[#374151] cursor-pointer tabular-nums"
            >
              <option value="12">12px</option>
              <option value="13">13px</option>
              <option value="14">14px</option>
              <option value="15">15px</option>
              <option value="16">16px</option>
            </select>
          </div>
        </div>

        {/* Body */}
        {showPlainPreview ? (
          renderSafePreview()
        ) : (
          <textarea
            ref={textareaRef}
            id={id}
            rows={expanded ? Math.max(rows + 8, 12) : rows}
            maxLength={maxLength}
            value={value}
            onChange={(e) => commitChange(e.target.value)}
            placeholder={placeholder}
            className="w-full px-3 py-2.5 text-[#1F2937] bg-white resize-y focus:outline-none leading-relaxed"
            style={{
              fontFamily:
                fontFamily === 'Arial' ? 'Arial, sans-serif' : fontFamily,
              fontSize: `${fontSize}px`,
              textAlign,
            }}
          />
        )}
      </div>

      {helperText && (
        <p className="text-[11px] text-[#00A65A] flex items-center gap-1">
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center w-3 h-3 rounded-full bg-[#00A65A] text-white text-[9px] font-bold shrink-0"
          >
            ?
          </span>
          <span>{helperText}</span>
        </p>
      )}
    </div>
  );
}
