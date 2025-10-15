import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Divider,
} from "@heroui/react";
import { ReactNode } from "react";

interface modalInterface {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  title: ReactNode;
  body: ReactNode;
  footer?: ReactNode;
}

export function GenericModal({
  isOpen,
  onOpenChange,
  title,
  body,
  footer,
}: modalInterface) {
  return (
    <Modal
      isDismissable={false}
      backdrop="blur"
      classNames={{
        body:
          "py-6 overflow-y-auto overflow-x-auto " +
          "scrollbar-thin scrollbar-thumb-rounded scrollbar-thumb-gray-400",
        backdrop: "blur !z-[40]",
        wrapper: "!z-[40] px-2 sm:px-4", // padding horizontal para evitar desbordes
        closeButton:
          "absolute top-4 right-4 bg-red-500 hover:bg-red-700 text-white font-bold rounded-full",
      }}
      isOpen={isOpen}
      radius="lg"
      onOpenChange={onOpenChange}
      placement="top"
    >
      <ModalContent
        className="rounded-2xl shadow-2xl w-full 
                   max-w-[95vw] sm:max-w-[90vw] md:max-w-5xl 
                   transition-all duration-300"
      >
        <>
          <ModalHeader className="flex flex-col text-base sm:text-lg">
            {title}
          </ModalHeader>
          <Divider className="mb-2 mx-auto" />
          <ModalBody className="space-y-5 text-gray-700 dark:text-gray-300 text-sm sm:text-base">
            {body}
          </ModalBody>
          <ModalFooter>{footer}</ModalFooter>
        </>
      </ModalContent>
    </Modal>
  );
}
