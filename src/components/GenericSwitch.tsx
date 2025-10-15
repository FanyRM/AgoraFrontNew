import { cn, Switch } from "@heroui/react";
import { ReactNode } from "react";

/* export function GenericSwitch({ sLabel = "", isSelected, setIsSelected, readOnly = false  }: { sLabel?: ReactNode; isSelected: boolean; setIsSelected: (isSelected: any) => void, readOnly?: boolean;  }) {
  return (
    <div className="w-full flex">
      <Switch
      isDisabled={readOnly} 
        defaultSelected={isSelected}
         onValueChange={readOnly ? undefined : setIsSelected}
        classNames={{
          base: cn(
            "inline-flex flex-row-reverse w-full max-w-full bg-content1 hover:bg-content2 items-center",
            "justify-between cursor-pointer rounded-lg gap-2 p-4 border-2 border-transparent",
            "bg-content2 hover:bg-content3 p-4 border-2 border-transparent",
            "data-[selected=true]:border-primary",
            readOnly && "cursor-default opacity-80"
            //"flex justify-between items-center w-full",
            //"bg-content2 hover:bg-content3 p-4 border-2 border-transparent",
            //"data-[selected=true]:border-primary min-w-[200px]",
          ),
          wrapper: "p-0 h-4 overflow-visible",
          thumb: cn(
            "w-6 h-6 border-2 shadow-lg",
            "group-data-[hover=true]:border-primary",
            //selected
            "group-data-[selected=true]:ms-6",
            // pressed
            "group-data-[pressed=true]:w-7",
            "group-data-[selected]:group-data-[pressed]:ms-4",
            readOnly && "border-transparent"
          ),
        }}
      >
        <div className="flex flex-col gap-1 flex-1">
          <p className="text-medium">{sLabel}</p>
          
        </div>
      </Switch>
    </div>
  );
}  */



export function GenericSwitch({
  sLabel = "",
  isSelected,
  setIsSelected,
  readOnly = false,
}: {
  sLabel?: ReactNode;
  isSelected: boolean;
  setIsSelected: (isSelected: any) => void;
  readOnly?: boolean;
}) {
  return (
    <div className={cn("w-full flex", readOnly && "opacity-70")}>
      <Switch
        isDisabled={readOnly}
        defaultSelected={isSelected}
        onValueChange={readOnly ? undefined : setIsSelected}
        classNames={{
          base: cn(
            "inline-flex flex-row-reverse w-full max-w-full items-center justify-between",
            "rounded-lg gap-2 p-4 border-2 border-transparent",
            "bg-content2 hover:bg-content3",
            "data-[selected=true]:border-primary",
            readOnly && "opacity-70"
          ),
          wrapper: "p-0 h-4 overflow-visible",
          thumb: cn(
            "w-6 h-6 border-2 shadow-lg",
            "group-data-[hover=true]:border-primary",
            "group-data-[selected=true]:ms-6",
            "group-data-[pressed=true]:w-7",
            "group-data-[selected]:group-data-[pressed]:ms-4",
            readOnly && "border-default-300"
          ),
        }}
      >
        <div className="flex flex-col gap-1 flex-1">
          <p
            className={cn(
              "text-medium transition-all",
              readOnly && "text-default-500 italic"
            )}
          >
            {sLabel}
          </p>
        </div>
      </Switch>
    </div>
  );
}