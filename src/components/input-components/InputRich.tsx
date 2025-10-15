import { ContentEditableEvent } from "react-simple-wysiwyg";
import { GenericInputInterface } from "../GenericInput";
import { RichTextEditor } from "@components/RichTextEditor";

interface InputRichTextProps extends GenericInputInterface {
  showToolbar?: boolean;
}

export function InputRichText({ sValue = "", onValueChange, sLabel, isRequired, isEditable = true, showToolbar = true }: InputRichTextProps) {
  const handleChange = (e: ContentEditableEvent) => {
    onValueChange?.(e.target.value);
  };

  return (
    <div className="w-full space-y-2">
      {sLabel && (
        <label className="block text-sm font-medium">
          {sLabel}
          {isRequired && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <RichTextEditor value={sValue} onChange={handleChange} disabled={!isEditable} showToolbar={showToolbar} />
    </div>
  );
}
