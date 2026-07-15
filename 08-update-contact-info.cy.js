describe("Bill Pay", () => {
  let user;
  let accounts;
  const billAmount = 30;

  before(() => {
    cy.readFile("cypress/fixtures/user.json").then((u) => (user = u));
    cy.readFile("cypress/fixtures/accounts.json").then((a) => (accounts = a));
  });

  beforeEach(() => {
    cy.login(user.username, user.password);
  });

  it("pays a bill successfully and shows a confirmation with payee details", () => {
    cy.generatePayee().then((payee) => {
      cy.getAccountBalance(accounts.primary).then((balanceBefore) => {
        cy.contains("a", "Bill Pay").click();

        cy.get('input[name="payee.name"]').type(payee.name);
        cy.get('input[name="payee.address.street"]').type(payee.street);
        cy.get('input[name="payee.address.city"]').type(payee.city);
        cy.get('input[name="payee.address.state"]').type(payee.state);
        cy.get('input[name="payee.address.zipCode"]').type(payee.zipCode);
        cy.get('input[name="payee.phoneNumber"]').type(payee.phoneNumber);
        cy.get('input[name="payee.accountNumber"]').type(payee.accountNumber);
        cy.get('input[name="payee.verifyAccountNumber"]').type(
          payee.accountNumber
        );
        cy.get('input[name="amount"]').type(String(billAmount));
        cy.get('select[name="fromAccountId"]').select(accounts.primary);
        cy.get('input[value="Send Payment"]').click();

        cy.get("#billpayResult", { timeout: 15000 }).should("be.visible");
        cy.get("#billpayResult").should("contain.text", "Bill Payment Complete");
        cy.get("#billpayResult").should(
          "contain.text",
          `$${billAmount.toFixed(2)}`
        );

        cy.getAccountBalance(accounts.primary).then((balanceAfter) => {
          expect(balanceAfter).to.eq(
            Math.round((balanceBefore - billAmount) * 100) / 100
          );
        });
      });
    });
  });

  it("shows validation errors when required payee fields are missing", () => {
    cy.contains("a", "Bill Pay").click();
    cy.get('input[value="Send Payment"]').click();

    cy.get("#billpayForm, #rightPanel").should(
      "contain.text",
      "Payee name is required."
    );
  });

  it("rejects payment when account number and verify-account number don't match", () => {
    cy.generatePayee().then((payee) => {
      cy.contains("a", "Bill Pay").click();
      cy.get('input[name="payee.name"]').type(payee.name);
      cy.get('input[name="payee.address.street"]').type(payee.street);
      cy.get('input[name="payee.address.city"]').type(payee.city);
      cy.get('input[name="payee.address.state"]').type(payee.state);
      cy.get('input[name="payee.address.zipCode"]').type(payee.zipCode);
      cy.get('input[name="payee.phoneNumber"]').type(payee.phoneNumber);
      cy.get('input[name="payee.accountNumber"]').type(payee.accountNumber);
      cy.get('input[name="payee.verifyAccountNumber"]').type("999999");
      cy.get('input[name="amount"]').type("10");
      cy.get('select[name="fromAccountId"]').select(accounts.primary);
      cy.get('input[value="Send Payment"]').click();

      cy.get("#billpayForm, #rightPanel").should(
        "contain.text",
        "Account number and verify account number do not match."
      );
    });
  });
});
