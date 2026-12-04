function financialRealityRules() {
  return `
==================================================
UNLIVED 7.4 — FINANCIAL REALITY
==================================================

All financial information is fictional
and represents one possible scenario.

Preserve the existing wallet structure.

Add the following fields to archive.wallet:

"openingBalance": 0,
"otherIncome": 0,
"otherExpenses": 0

openingBalance represents available money
at the beginning of the displayed period.

otherIncome represents income not included
in the selected recent transactions.

otherExpenses represents spending not included
in the selected recent transactions.

All three fields must be numeric.

otherIncome and otherExpenses must be
non-negative.

The following equations must hold:

income =
positive transactions + otherIncome

expenses =
absolute value of negative transactions
+ otherExpenses

balance =
openingBalance + income - expenses

Expense categories must add up to expenses.

Use positive amounts for income.
Use negative amounts for spending.

Do not confuse savings with monthly income.

==================================================
LIFESTYLE AND MONEY
==================================================

Respect the user's requested circumstances.

Do not invent a conventional career merely
to justify financial stability.

Income may come from employment, temporary work,
freelancing, savings, family support, pensions,
selling possessions or other plausible sources.

A person may have no income during this period.

Do not assume guaranteed welfare payments,
legal eligibility or financial assistance.

Do not automatically make unconventional
lifestyles financially disastrous.

Do not automatically make professional
lifestyles wealthy.

Financial circumstances must reflect
the Life Bible.

==================================================
TRANSACTIONS
==================================================

Preserve the existing number of transactions.

Choose transactions from the actual
circumstances of this particular life.

Include diverse ordinary spending.

Do not repeatedly generate the same
coffee, supermarket and restaurant purchases
in every archive.

Transactions may involve any plausible
part of everyday material life.

Use the appropriate local currency.

Amounts should be plausible for the location,
lifestyle and fictional time period.

Avoid false precision about future prices.

==================================================
RECEIPTS
==================================================

When a transaction references a receipt,
use the existing receiptId field.

The receipt must refer to the same purchase.

Its amount and currency must match
the transaction.

Do not create a receipt for every purchase.

Preserve all existing physical objects.

==================================================

==================================================
MONTHLY BUDGET 7.4.1
==================================================

The wallet represents financial activity
during the archive's calendar month,
up to the archive date.

The balance represents available money
on the archive date.

Income and expenses represent the entire
elapsed part of that calendar month.

Recent transactions are only a selection
of financial activity.

They do not represent every payment.

Include applicable recurring expenses:

- housing or accommodation
- groceries and everyday food
- utilities
- transportation
- insurance
- communication and internet
- taxes when relevant
- subscriptions when relevant
- personal and household spending
- other lifestyle-specific expenses

These are considerations, not mandatory
categories for every person.

Do not invent rent for someone who lives
rent-free or has no rented accommodation.

Do not invent employment, insurance,
subscriptions or other obligations
that contradict the requested lifestyle.

Respect the Life Bible.

If a regular expense is not included
in the recent transactions, include it
in otherExpenses.

If income is not included in the recent
transactions, include it in otherIncome.

Do not count any payment twice.

Do not include payments that occur
after the archive date.

Use the same calendar month and year
throughout the wallet.

Expense categories should describe the
entire elapsed period, not only the
selected recent transactions.

Consider local living costs without
presenting fictional future prices
as verified facts.

Do not artificially increase or decrease
expenses to produce a desired emotional
impression of a particular lifestyle.

==================================================

FINAL REQUIREMENTS
==================================================

Keep all user-facing content in English.

Preserve the existing wallet fields:

currency
balance
income
expenses
categories
transactions

The new fields are additional internal data.

Financial information is a fictional simulation,
not a verified forecast or financial advice.

==================================================
`;
}

function number(value) {
  if (
    typeof value !== "number" &&
    typeof value !== "string"
  ) {
    return null;
  }

  if (String(value).trim() === "") {
    return null;
  }

  const result = Number(value);

  return Number.isFinite(result)
    ? result
    : null;
}

function round(value) {
  return Math.round(
    (value + Number.EPSILON) * 100
  ) / 100;
}

function normalizeWallet(life) {
  const wallet = life?.archive?.wallet;

  if (!wallet || typeof wallet !== "object") {
    return life;
  }

  const warnings = [];

  const transactions = Array.isArray(
    wallet.transactions
  )
    ? wallet.transactions
    : [];

  let transactionIncome = 0;
  let transactionExpenses = 0;

  const spending = new Map();

  wallet.transactions = transactions.map(
    (item, index) => {
      const amount = number(item.amount);

      if (amount === null) {
        warnings.push(
          `Invalid transaction amount: ${index + 1}`
        );

        return item;
      }

      const category = String(
        item.category || "Other"
      );

      if (amount > 0) {
        transactionIncome += amount;
      }

      if (amount < 0) {
        transactionExpenses += Math.abs(amount);

        spending.set(
          category,
          (spending.get(category) || 0)
          + Math.abs(amount)
        );
      }

      return {
        ...item,
        name: item.name || item.title || "Transaction",
        amount: round(amount),
        category
      };
    }
  );

  // Do not invent amounts for invalid transactions.
  if (warnings.length > 0) {
    console.warn(
      "[Financial Reality]",
      warnings
    );

    return life;
  }

  const previousIncome = Math.max(
    0,
    number(wallet.income) || 0
  );

  const previousExpenses = Math.max(
    0,
    number(wallet.expenses) || 0
  );

  const otherIncome = Math.max(
    0,
    number(wallet.otherIncome) ??
      (previousIncome - transactionIncome)
  );

  const otherExpenses = Math.max(
    0,
    number(wallet.otherExpenses) ??
      (previousExpenses - transactionExpenses)
  );

  const income = round(
    transactionIncome + otherIncome
  );

  const expenses = round(
    transactionExpenses + otherExpenses
  );

  const openingBalance = round(
    number(wallet.openingBalance) ??
      ((number(wallet.balance) || 0)
        - income + expenses)
  );

  const balance = round(
    openingBalance + income - expenses
  );

  // Preserve generated spending categories
  // when their totals are already consistent.

  const originalCategories = Array.isArray(
    wallet.categories
  )
    ? wallet.categories
    : [];

  const categoriesValid =
    originalCategories.length > 0 &&
    originalCategories.every(item =>
      number(item.amount) !== null &&
      number(item.amount) >= 0
    );

  const categoryTotal = categoriesValid
    ? round(
        originalCategories.reduce(
          (sum, item) =>
            sum + Number(item.amount),
          0
        )
      )
    : null;

  let categories;

  if (
    categoriesValid &&
    Math.abs(categoryTotal - expenses) < 0.01
  ) {
    categories = originalCategories.map(item => ({
      ...item,
      amount: round(Number(item.amount))
    }));
  } else {
    categories = Array.from(
      spending,
      ([name, amount]) => ({
        name,
        amount: round(amount)
      })
    );

    if (otherExpenses > 0) {
      categories.push({
        name: "Other spending",
        amount: round(otherExpenses)
      });
    }
  }

  wallet.openingBalance = openingBalance;
  wallet.otherIncome = round(otherIncome);
  wallet.otherExpenses = round(otherExpenses);
  wallet.income = income;
  wallet.expenses = expenses;
  wallet.balance = balance;
  wallet.categories = categories;

  wallet.financialSimulation = true;

  const finalCategoryTotal = round(
    categories.reduce(
      (sum, item) => sum + item.amount,
      0
    )
  );

  console.log("");
  console.log(
    `[Financial Reality 7.4] ${life.title || life.id}`
  );

  console.table({
    currency: wallet.currency,
    openingBalance,
    income,
    expenses,
    balance,
    categoryTotal: finalCategoryTotal,
    transactions: transactions.length,
    balanceValid:
      Math.abs(
        openingBalance + income - expenses - balance
      ) < 0.01,
    categoriesValid:
      Math.abs(finalCategoryTotal - expenses) < 0.01
  });

  return life;
}

module.exports = {
  financialRealityRules,
  normalizeWallet
};
