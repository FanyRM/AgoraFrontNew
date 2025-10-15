import { Draggable, Droppable } from "@hello-pangea/dnd";

const FieldSidebar = () => {
  const fields = [
    { id: "field-text", label: "Texto", type: "text" },
    { id: "field-number", label: "Número", type: "number" },
    { id: "field-rating", label: "Estrellas", type: "rating" },
  ];

  return (
    <div className="w-64 bg-blue-50 p-4 border-r">
      <h2 className="font-semibold mb-2">Campos</h2>
      <Droppable droppableId="sidebar" isDropDisabled={true}>
        {(provided) => (
          <div ref={provided.innerRef} {...provided.droppableProps}>
            {fields.map((field, index) => (
              <Draggable draggableId={field.id} index={index} key={field.id}>
                {(provided) => (
                  <div
                    className="bg-white p-2 mb-2 border rounded shadow cursor-move"
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                  >
                    {field.label}
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
};

export default FieldSidebar;
