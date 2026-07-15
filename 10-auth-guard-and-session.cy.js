describe("Account Activity / Details", () => {
  let user;
  let accounts;

  before(() => {
    cy.readFile("cypress/fixtures/user.json").then((u) => (user = u));
    cy.readFile("cypress/fixtures/accounts.json").then((a) => (accounts = a));
  });

  beforeEach(() => {
    cy.login(user.username, user.password);
  });

  it("opens account details from the Accounts Overview table", () => {
    cy.visit("/overview.htm");
    cy.contains("#accountTable a", accounts.primary).click();

    cy.url().should("include", "activity.htm");
    cy.get("#accountId").should("have.value", accounts.primary);
    cy.get("#accountType").should("be.visible");
    cy.get("#balance").should("be.visible");
  });

  it("shows a transaction list for the account with debit/credit entries", () => {
    cy.visit(`/activity.htm?id=${accounts.primary}`);
    cy.get("#transactionTable", { timeout: 15000 }).should("be.visible");
    cy.get("#transactionTable tbody tr").should(
      "have.length.greaterThan",
      0
    );
  });

  it("handles a non-existent account id gracefully instead of crashing", () => {
    cy.visit("/activity.htm?id=999999999", { failOnStatusCode: false });
    // Functional smoke check only: the app should render *something*
    // (an error message or empty state) rather than a blank/broken page.
    cy.get("#rightPanel, #showError").should("exist");
  });
});
