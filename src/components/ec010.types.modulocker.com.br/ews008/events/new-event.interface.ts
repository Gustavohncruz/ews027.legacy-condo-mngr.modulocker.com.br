export interface NewEventInterface {
    args: string;
    createdAt: Date;
    event: string;
}

export interface WriteEventInterface {
    events: NewEventInterface[];
}