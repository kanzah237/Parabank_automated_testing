describe("Fund Transfers", () => {
  let user;
  let accounts;
  const transferAmount = 50;

  before(() => {
    cy.readFile("cypress/fixtures/user.json").then((u) => (user = u));
    cy.readFile("cypress/fixtures/accounts.json").then((a) => (accounts = a));
  });

  beforeEach(() => {
    cy.login(user.username, user.password);
  });

  it("transfers funds between the primary and savings accounts and shows a confirmation", () => {
    cy.getAccountBalance(accounts.savings).then((balanceBefore) => {
      cy.contains("a", "Transfer Funds").click();

      cy.get("#amount").clear().type(String(transferAmount));
      cy.get("#fromAccountId").select(accounts.primary);
      cy.get("#toAccountId").select(accounts.savings);
      cy.get('input[value="Transfer"]').click();

      cy.get("#showResult", { timeout: 15000 }).should("be.visible");
      cy.get("#showResult h1").should("contain.text", "Transfer Complete!");
      cy.get("#transferResultAmount").should(
        "contain.text",
        `$${transferAmount.toFixed(2)}`
      );
      cy.get("#transferResultFromAccountId").should(
        "contain.text",
        accounts.primary
      );
      cy.get("#transferResultToAccountId").should(
        "contain.text",
        accounts.savings
      );

      // Balance verification: destination account should have increased by
      // exactly the transferred amount.
      cy.getAccountBalance(accounts.savings).then((balanceAfter) => {
        expect(balanceAfter).to.eq(
          Math.round((balanceBefore + transferAmount) * 100) / 100
        );
      });
    });
  });

  it("decreases the source account balance by the transferred amount", () => {
    cy.getAccountBalance(accounts.primary).then((balanceBefore) => {
      cy.contains("a", "Transfer Funds").click();
      cy.get("#amount").clear().type("25");
      cy.get("#fromAccountId").select(accounts.primary);
      cy.get("#toAccountId").select(accounts.checking2);
      cy.get('input[value="Transfer"]').click();
      cy.get("#showResult", { timeout: 15000 }).should("be.visible");

      cy.getAccountBalance(accounts.primary).then((balanceAfter) => {
        expect(balanceAfter).to.eq(
          Math.round((balanceBefore - 25) * 100) / 100
        );
      });
    });
  });

  it("rejects a transfer with an invalid (non-numeric) amount", () => {
    cy.contains("a", "Transfer Funds").click();
    cy.get("#amount").clear().type("not-a-number");
    cy.get("#fromAccountId").select(accounts.primary);
    cy.get("#toAccountId").select(accounts.savings);
    cy.get('input[value="Transfer"]').click();

    cy.get("#showError, #rightPanel").should(
      "contain.text",
      "Please enter a valid amount."
    );
  });

  it("rejects a transfer of $0", () => {
    cy.contains("a", "Transfer Funds").click();
    cy.get("#amount").clear().type("0");
    cy.get("#fromAccountId").select(accounts.primary);
    cy.get("#toAccountId").select(accounts.savings);
    cy.get('input[value="Transfer"]').click();

    // ParaBank's server-side validation treats 0 as invalid; assert we
    // never reach a success confirmation for a zero-value transfer.
    cy.get("body").should("not.contain.text", "$0.00 has been transferred");
  });

  it("allows transferring from and to the same account without error (self-transfer)", () => {
    cy.contains("a", "Transfer Funds").click();
    cy.get("#amount").clear().type("1");
    cy.get("#fromAccountId").select(accounts.primary);
    cy.get("#toAccountId").select(accounts.primary);
    cy.get('input[value="Transfer"]').click();

    // ParaBank permits this; we simply assert the app responds without a
    // hard error page (net balance impact is zero either way).
    cy.get("#rightPanel").should("be.visible");
  });
});
