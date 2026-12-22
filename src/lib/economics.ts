import type { Config, OrderLine } from '../types'

/** Formulas from section 5 of the build guide. n = orders in the batch, p = campus item price. */
export const riderCostPerOrder = (n: number, c: Config) => c.riderCostPerRun / n
const incomePerOrder = (p: number, c: Config) => c.commissionCampus * p + c.dropFee + c.platformFeeCampus
export const contributionPerOrder = (p: number, n: number, c: Config) => incomePerOrder(p, c) - riderCostPerOrder(n, c)
export const breakEvenBatch = (p: number, c: Config) => c.riderCostPerRun / incomePerOrder(p, c)
/** Food value of one order. Fees are added once per order, not per dish. */
export const itemsValue = (lines: OrderLine[]) => lines.reduce((sum, l) => sum + l.lockedItemPrice * l.qty, 0)
export const campusTotal = (itemPrice: number, c: Config) => itemPrice + c.dropFee + c.platformFeeCampus
export const normalTotal = (itemPrice: number, c: Config) => itemPrice + c.deliveryFeeNormal + c.platformFeeNormal
export const savingShare = (campus: number, normal: number) => 1 - campus / normal
