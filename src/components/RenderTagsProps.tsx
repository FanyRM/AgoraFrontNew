import { ColorVariant } from "shared/interfaces/ColorInterfaces";
import { ChipTag } from "./ChipTag";
import { Tooltip } from "@heroui/react";
import { TagDTO } from "@modules/forms/types/FormTypes";

interface RenderTagsProps {
  // tagsList toma los tags a enlistar
  tagsList: TagDTO[];
  // maxSize determina la cantidad maxima a mostrar, al exceder se muestran con ToolTip
  maxSize?: number;
}

export function RenderTags({ tagsList, maxSize = 5 }: RenderTagsProps) {
  if (tagsList.length === 0) {
    return <span className="text-gray-400 text-sm">{"N/A"}</span>;
  } else
    return (
      <div className="flex-1">
        <div className="flex flex-row flex-wrap gap-2">
          {tagsList.slice(0, maxSize).map((tag, index) => (
            <div key={index} className="transform hover:scale-105 transition-transform duration-200">
              <ChipTag children={tag.name} sColor={tag.color as ColorVariant} />
            </div>
          ))}
          {tagsList.length > maxSize && (
            <div className="transform hover:scale-105 transition-transform duration-200">
              <Tooltip
                showArrow
                classNames={{
                  base: ["before:bg-neutral-200 dark:before:bg-neutral-600"],
                  content: ["bg-neutral-100 text-black", "dark:bg-zinc-800 dark:text-white", "w-full", "max-w-none", "p-3"],
                }}
                content={
                  <div className="flex flex-wrap gap-1">
                    {tagsList.slice(maxSize).map((tag, index) => (
                      <ChipTag key={index} children={tag.name} sColor={tag.color as ColorVariant} />
                    ))}
                  </div>
                }
                placement="top"
              >
                <div className="cursor-pointer">
                  <ChipTag children={`+${tagsList.length - maxSize}`} sColor="gray" />
                </div>
              </Tooltip>
            </div>
          )}
        </div>
      </div>
    );
}
