import { GenericSwitch } from "@components/GenericSwitch";
import { Card, CardBody } from "@heroui/react";
import React from "react";
import { CatalogDTO } from "shared/interfaces/CatalogsInterfaces";
import { FieldTypeEnum, StaticFieldDTO } from "shared/interfaces/CustomFieldInterfaces";
import { GenericDatePicker } from "./GenericDatePicker";
import { GenericDateTimePicker } from "./GenericDateTimePicker";
import { GenericSelect } from "./GenericSelect";
import { InputDecimal } from "./input-components/InputDecimal";
import { InputFile } from "./input-components/InputFile";
import { InputImage } from "./input-components/InputImage";
import { InputInteger } from "./input-components/InputInteger";
import { InputString } from "./input-components/InputString";
import { FieldVariationTypeEnum } from "@modules/forms/types/FormTypes";
import { InputUniqueSelectionList } from "./input-components/InputUniqueSelectionList";
import { InputMultipleSelectionList } from "./input-components/InputMultipleSelectionList";
import { InputRichText } from "./input-components/InputRich";

interface GenericFormProps {
  fieldOrigin: StaticFieldDTO;
  fieldsInfoEdited: Array<StaticFieldDTO>;
  setFieldsInfoEdited?: React.Dispatch<React.SetStateAction<Array<StaticFieldDTO>>>;
  catalog?: CatalogDTO;
  isEditable?: boolean;
  tableMode?: boolean;
}

export interface GenericInputInterface {
  sValue?: string;
  onValueChange?: (val: any) => void;
  sLabel?: string;
  placeholder?: string;
  sId: string;
  isRequired: boolean;
  isMultiple?: boolean;
  catalog?: CatalogDTO;
  sAccept?: string;
  isEditable?: boolean;
  tableMode?: boolean;
}

export interface FieldFileTable {
  id: string;
  name: string;
  type: string;
  content: string;
  route?: string;
}

export function GenericInput({ fieldOrigin, setFieldsInfoEdited, catalog, isEditable = true, tableMode = false }: GenericFormProps) {
  const handleOnChange = (value: string) => {
    if (setFieldsInfoEdited) {
      setFieldsInfoEdited((prevFields) => {
        const index = prevFields.findIndex((e) => e.id === fieldOrigin.id);
        if (index >= 0) {
          const updatedFields = [...prevFields];
          updatedFields[index] = {
            ...updatedFields[index],
            value: value.toString(),
            isEdited: true,
          };
          return updatedFields;
        } else {
          const newField: StaticFieldDTO = {
            ...fieldOrigin,
            value: value.toString(),
            isEdited: true,
          };
          return [...prevFields, newField];
        }
      });
    }
  };

  const renderInputComponent = (type: FieldTypeEnum) => {
    switch (type) {
      case FieldTypeEnum.String:
        if (fieldOrigin.fieldVariation === FieldVariationTypeEnum.RichText) {
          return (
            <InputRichText
              onValueChange={handleOnChange}
              sLabel={fieldOrigin.name}
              sId={fieldOrigin.id}
              isRequired={fieldOrigin.isRequired}
              sValue={fieldOrigin.value}
              isEditable={isEditable}
            />
          );
        }
        return (
          <InputString
            onValueChange={handleOnChange}
            sLabel={fieldOrigin.name}
            placeholder={""}
            sId={fieldOrigin.name}
            isRequired={fieldOrigin.isRequired}
            sValue={fieldOrigin.value}
            isEditable={isEditable}
          />
        );

      case FieldTypeEnum.Boolean:
        return <GenericSwitch sLabel={fieldOrigin.name} isSelected={fieldOrigin.value == "true"} setIsSelected={handleOnChange} readOnly={!isEditable} />;

      case FieldTypeEnum.Integer:
        return (
          <InputInteger
            onValueChange={handleOnChange}
            sLabel={fieldOrigin.name}
            placeholder={""}
            sId={fieldOrigin.id}
            isRequired={fieldOrigin.isRequired}
            sValue={fieldOrigin.value}
            isEditable={isEditable}
          />
        );

      case FieldTypeEnum.Decimal:
        return (
          <InputDecimal
            onValueChange={handleOnChange}
            sLabel={fieldOrigin.name}
            placeholder={""}
            sId={fieldOrigin.id}
            isRequired={fieldOrigin.isRequired}
            sValue={fieldOrigin.value}
            isEditable={isEditable}
          />
        );

      case FieldTypeEnum.Date:
        return <GenericDatePicker sLabel={fieldOrigin.name} onChange={handleOnChange} isRequired={fieldOrigin.isRequired} sValue={fieldOrigin.value} readOnly={!isEditable} />;

      case FieldTypeEnum.Datetime:
        return <GenericDateTimePicker sLabel={fieldOrigin.name} onChange={handleOnChange} isRequired={fieldOrigin.isRequired} sValue={fieldOrigin.value} readOnly={!isEditable} />;

      case FieldTypeEnum.Image:
        return (
          <InputImage
            sLabel={fieldOrigin.name}
            onValueChange={handleOnChange}
            placeholder={""}
            sId={""}
            isRequired={fieldOrigin.isRequired}
            isMultiple={true}
            sValue={fieldOrigin.value}
            isEditable={isEditable}
            tableMode={tableMode}
          />
        );

      case FieldTypeEnum.Archive:
        return (
          <InputFile
            onValueChange={handleOnChange}
            sLabel={fieldOrigin.name}
            placeholder={""}
            sId={fieldOrigin.id}
            isRequired={fieldOrigin.isRequired}
            isMultiple={fieldOrigin.isMultiple}
            sValue={fieldOrigin.value}
            isEditable={isEditable}
            tableMode={tableMode}
          />
        );

      case FieldTypeEnum.CustomCatalog:
        const catalogOptions = catalog?.values?.map((value) => ({ value, label: value })) || [];
        if (fieldOrigin.fieldVariation === FieldVariationTypeEnum.UniqueSelectionList) {
          return (
            <InputUniqueSelectionList
              sLabel={fieldOrigin.name}
              sId={fieldOrigin.id}
              sValue={fieldOrigin.value}
              onValueChange={handleOnChange}
              options={catalogOptions}
              isRequired={fieldOrigin.isRequired}
              isEditable={isEditable}
              showExtraInfo={true}
            />
          );
        }

        if (fieldOrigin.fieldVariation === FieldVariationTypeEnum.MultipleSelectionList) {
          return (
            <InputMultipleSelectionList
              sLabel={fieldOrigin.name}
              sId={fieldOrigin.id}
              sValue={fieldOrigin.value}
              onValueChange={handleOnChange}
              options={catalogOptions}
              isRequired={fieldOrigin.isRequired}
              isEditable={isEditable}
            />
          );
        }

        return (
          <GenericSelect
            label={fieldOrigin.name}
            value={catalogOptions.find(opt => opt.value === fieldOrigin.value) ?? null}
            onChange={(selected) => handleOnChange(selected?.value || "")}
            options={catalogOptions}
            isRequired={fieldOrigin.isRequired}
            isDisabled={!isEditable}
          />
        );

      default:
        return (
          <Card>
            <CardBody>Característica en desarrollo</CardBody>
          </Card>
        );
    }
  };

  return renderInputComponent(fieldOrigin.type);
}
