export interface accountDTO {
  name: string;
  lastname: string;
  roles: string[];
  email: string;
}

export function NewAccount(): accountDTO {
  return {
    name: "",
    lastname: "",
    roles: [],
    email: "",
  };
}

export interface rolDTO {
  description: "";
  groupName: "";
}

export interface optionRol {
  label: string;
  value: string;
  color?: string;
}

export interface userDTO {
  customerId: string;
  name: string;
  lastName: string;
  email: string;
  roles: string[];
  username: string;
}

export function NewUser(): userDTO {
  return {
    customerId: "",
    name: "",
    lastName: "",
    email: "",
    roles: [],
    username: "",
  };
}
