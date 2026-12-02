import { validate, stringify, parse } from 'uuid';

export function uuidEquals(uuid1: string, uuid2: string): boolean {
    if (!validate(uuid1) || !validate(uuid2)) {
        return false;
    }

    return stringify(parse(uuid1)) === stringify(parse(uuid2));
}
