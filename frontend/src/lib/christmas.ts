// Christmas campaign 2026/27: the look and the schedule notice switch themselves off
// after LAST_DAY, when regular opening hours resume (7 January).
import { madridNow } from "./hours";

const LAST_DAY = "2027-01-06";

export const isChristmas = (): boolean => madridNow().today <= LAST_DAY;
