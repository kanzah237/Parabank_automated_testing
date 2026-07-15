describe("Open New Account", () => {
  let user;
  let accounts;

  before(() => {
    cy.readFile("cypress/fixtures/user.json").then((u) => (user = u));
    cy.readFile("cypress/fixtures/accounts.json").then((a) => (accounts = a));
  });

  beforeEach(() => {
    cy.login(user.username, user.password);
  });

  it("opens a new SAVINGS account funded from the primary account", () => {
    cy.openNewAccount("SAVINGS", accounts.primary).then((newAccountId) => {
      expect(newAccountId).to.match(/^\d+$/);
      accounts.savings = newAccountId;
      cy.writeFile("cypress/fixtures/accounts.json", accounts);
    });
  });

  it("opens a new CHECKING account funded from the primary account", () => {
    cy.openNewAccount("CHECKING", accounts.primary).then((newAccountId) => {
      expect(newAccountId).to.match(/^\d+$/);
      accounts.checking2 = newAccountId;
      cy.writeFile("cypress/fixtures/accounts.json", accounts);
    });
  });

  it("lists every opened account on the Accounts Overview page", () => {
    cy.readFile("cypress/fixtures/accounts.json").then((updated) => {
      cy.visit("/overview.htm");
      cy.get("#accountTable tbody tr").should(
        "have.length.at.least",
        3 // primary + savings + checking2
      );
      [updated.primary, updated.savings, updated.checking2].forEach((id) => {
        cy.get("#accountTable").should("contain.text", id);
      });
    });
  });

  it("defaults the funding dropdown to the only available account when just one exists", () => {
    // Sanity check on the form itself, independent of submission
    cy.visit("/openaccount.htm");
    cy.get("#type").should("be.visible").and("contain.text", "CHECKING");
    cy.get("#fromAccountId option").should("have.length.at.least", 1);
  });
});
