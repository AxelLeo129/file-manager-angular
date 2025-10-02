import { IconDefinition } from "@fortawesome/fontawesome-svg-core";

export interface Folder {
  id: number;
  name: string;
  brand: {
    id: number;
    name: string;
  };
  children: Folder[];
  isParentFolder: boolean;
  icon?: IconDefinition;
}
