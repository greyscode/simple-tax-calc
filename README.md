# Tax Calc

Simple income-tax calculator for **tax year 2026–27** (1 April 2026 – 31 March 2027) under the Income-tax Act 2025. Open `index.html` in a browser.

Not tax advice. Special-rate income (listed capital gains, crypto) is not modelled.

## New regime (default, s.202)

| Taxable income | Rate |
| --- | --- |
| Up to ₹4,00,000 | Nil |
| ₹4,00,001 – ₹8,00,000 | 5% |
| ₹8,00,001 – ₹12,00,000 | 10% |
| ₹12,00,001 – ₹16,00,000 | 15% |
| ₹16,00,001 – ₹20,00,000 | 20% |
| ₹20,00,001 – ₹24,00,000 | 25% |
| Above ₹24,00,000 | 30% |

- Standard deduction on salary: **₹75,000**
- Chapter VI-A deductions (80C, 80D, self-occupied home-loan interest, etc.) do **not** apply
- Rebate (s.156 / 87A): tax wiped out if taxable income is **₹12,00,000** or less (max ₹60,000). Marginal relief just above ₹12 lakh: tax cannot exceed the income over ₹12 lakh
- With the standard deduction, salary up to **₹12,75,000** can be tax-free if there is no other income

## Old regime (opt-out)

Rates depend on age. HUF uses the below-60 bands.

### Below 60

| Taxable income | Rate |
| --- | --- |
| Up to ₹2,50,000 | Nil |
| ₹2,50,001 – ₹5,00,000 | 5% |
| ₹5,00,001 – ₹10,00,000 | 20% |
| Above ₹10,00,000 | 30% |

### 60–79 (senior citizen)

| Taxable income | Rate |
| --- | --- |
| Up to ₹3,00,000 | Nil |
| ₹3,00,001 – ₹5,00,000 | 5% |
| ₹5,00,001 – ₹10,00,000 | 20% |
| Above ₹10,00,000 | 30% |

### 80+ (super senior citizen)

| Taxable income | Rate |
| --- | --- |
| Up to ₹5,00,000 | Nil |
| ₹5,00,001 – ₹10,00,000 | 20% |
| Above ₹10,00,000 | 30% |

- Standard deduction on salary: **₹50,000**
- Rebate: tax wiped out if taxable income is **₹5,00,000** or less (max ₹12,500)
- Common deductions in this calculator: 80C (capped ₹1,50,000), 80D, self-occupied home-loan interest (capped ₹2,00,000), other

## Surcharge and cess (both regimes)

Health and education cess is **4%** of tax + surcharge.

| Taxable income | Surcharge |
| --- | --- |
| Up to ₹50 lakh | Nil |
| Above ₹50 lakh to ₹1 crore | 10% |
| Above ₹1 crore to ₹2 crore | 15% |
| Above ₹2 crore to ₹5 crore | 25% |
| Above ₹5 crore | 25% (new) / 37% (old) |

## In-hand estimate

Monthly in-hand uses the **selected** regime:

`gross monthly salary − (annual tax ÷ 12) − monthly PF − monthly professional tax`

Overall is that monthly figure × 12.

![EMI Calc screenshot](screenshot.png)
