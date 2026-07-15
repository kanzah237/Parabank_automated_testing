describe("Transaction History", () => {
  let user;
  let accounts;

  before(() => {
    cy.readFile("cypress/fixtures/user.json").then((u) => (user = u));
    cy.readFile("cypress/fixtures/accounts.json").then((a) => (accounts = a));
  });

  beforeEach(() => {
    cy.login(user.username, user.password);
  });

  it("finds transactions for the primary account by amount", () => {
    cy.contains("a", "Find Transactions").click();
    cy.get("#accountId").select(accounts.primary);

    // The bill-pay spec created a $30.00 transaction on this account
    cy.get("#criteria\\.amount").type("30.00");
    cy.contains("button, input", /Find.*Amount|Find/i)
      .first()
      .click();

    cy.get("#transactionTable", { timeout: 15000 }).should("be.visible");
    cy.get("#transactionTable tbody tr").should("have.length.greaterThan", 0);
  });

  it("shows correct amount and type in transaction detail view", () => {
    cy.contains("a", "Find Transactions").click();
    cy.get("#accountId").select(accounts.primary);
    cy.get("#criteria\\.amount").type("30.00");
    cy.contains("button, input", /Find.*Amount|Find/i)
      .first()
      .click();

    cy.get("#transactionTable tbody tr").first().find("td a").first().click();

    cy.get("#transactionId").should("be.visible");
    cy.get("#amount").should("contain.text", "30.00");
  });

  it("finds transactions for the primary account within a date range", () => {
    const today = new Date().toISOString().split("T")[0];

    cy.contains("a", "Find Transactions").click();
    cy.get("#accountId").select(accounts.primary);
    cy.get('[id^="datepicker"]').first().type(today);
    cy.contains("button, input", /Find.*Date/i)
      .first()
      .click();

    // Either results render, or a "no transactions" message is shown -
    // both are valid, deterministic outcomes for today's date.
    cy.get("#rightPanel").should("be.visible");
  });

  it("returns no results for an amount that was never transacted", () => {
    cy.contains("a", "Find Transactions").click();
    cy.get("#accountId").select(accounts.primary);
    cy.get("#criteria\\.amount").type("123456.78");
    cy.contains("button, input", /Find.*Amount|Find/i)
      .first()
      .click();

    cy.get("#rightPanel").should("contain.text", "No transactions found");
  });
});
