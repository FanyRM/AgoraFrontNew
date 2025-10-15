import Editor, {
  ContentEditableEvent,
  Toolbar,
  BtnUndo,
  BtnRedo,
  BtnBold,
  BtnItalic,
  BtnUnderline,
  BtnStrikeThrough,
  BtnBulletList,
  BtnNumberedList,
  BtnLink,
  Separator,
} from "react-simple-wysiwyg";
import "@styles/RichTextEditor.css";

interface Props {
  value: string;
  onChange: (e: ContentEditableEvent) => void;
  className?: string;
  disabled?: boolean;
  showToolbar?: boolean;
}

export function RichTextEditor({ value, onChange, className, disabled = false, showToolbar = true }: Props) {
  return (
    <div className={`custom-editor ${className || ""}`}>
      <Editor
        value={value}
        onChange={onChange}
        containerProps={{
          className: !showToolbar ? "no-toolbar" : "",
        }}
        disabled={disabled}
      >
        {showToolbar && (
          <Toolbar>
            <BtnUndo />
            <BtnRedo />
            <Separator />
            <BtnBold />
            <BtnItalic />
            <BtnUnderline />
            <BtnStrikeThrough />
            <Separator />
            <BtnBulletList />
            <BtnNumberedList />
            <BtnLink />
          </Toolbar>
        )}
      </Editor>
    </div>
  );
}
