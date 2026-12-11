import { myRequest } from "..";
import type { IAccount } from "@/types";

export const api_accountLogin = (account: IAccount) =>
	myRequest.post({ url: "/login", data: account });
