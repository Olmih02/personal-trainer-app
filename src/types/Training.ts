import type {Customer} from './Customer';


export interface Training {
    id: number;
    date: string;
    duration: number;
    activity: string;
    customer: Customer;
}
