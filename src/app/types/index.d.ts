import { TAuthUser } from "../interfaces/common";

declare global {
    namespace Express {
        interface Request {
            user: TAuthUser;
        }
    }
}
