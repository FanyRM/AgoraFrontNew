export interface FieldFileRequest {
  name: string;
  type: string;
  content: string;
  route?: string; //COMMENT: Uso especifico para modales que muestren varios archivos
}
