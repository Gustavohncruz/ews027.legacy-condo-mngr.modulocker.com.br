export interface RentedUserBoxesInterface {
    description: string;
    local: string;
    locationId: string;
    restrictions?: string;
    boxes: number[];
}

export interface  RentedUserBoxesListInterface {
    isValidUser: boolean;
    password: string;
    modulockers: RentedUserBoxesInterface[];
}