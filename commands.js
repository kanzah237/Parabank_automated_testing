describe("Request Loan", () => {
  let user;
  let accounts;

  before(() => {
    cy.readFile("cypress/fixtures/user.json").then((u) => (user = u));
    cy.readFile("cypress/fixtures/accounts.json").then((a) => (accounts = a));
  });

  beforeEach(() => {
    cy.login(user.username, user.password);
  });

  it("submits a small, well-collateralized loan request and shows a decision", () => {
    cy.contains("a", "Request Loan").click();

    cy.get("#amount").type("500");
    cy.get("#downPayment").type("500"); // down payment == amount strongly favors approval
    cy.get("#fromAccountId").select(accounts.primary);
    cy.get('input[value="Apply Now"]').click();

    cy.get("#loanRequestApprovedPanel, #loanRequestDeniedPanel", {
      timeout: 15000
    }).should("be.visible");
    cy.get("#rightPanel").should("contain.text", "Loan Request Processed");
  });

  it("shows the new loan account on Accounts Overview if the loan is approved", () => {
    cy.contains("a", "Request Loan").click();
    cy.get("#amount").type("100");
    cy.get("#downPayment").type("100");
    cy.get("#fromAccountId").select(accounts.primary);
    cy.get('input[value="Apply Now"]').click();

    cy.get("body", { timeout: 15000 }).then(($body) => {
      if ($body.find("#loanRequestApprovedPanel").length) {
        cy.get("#newAccountId")
          .invoke("text")
          .then((newLoanAccountId) => {
            cy.visit("/overview.htm");
            cy.get("#accountTable").should(
              "contain.text",
              newLoanAccountId.trim()
            );
          });
      } else {
        cy.log("Loan was denied for this run - approval-dependent assertion skipped");
      }
    });
  });

  it("validates that a loan amount is required", () => {
    cy.contains("a", "Request Loan").click();
    cy.get('input[value="Apply Now"]').click();

    cy.get("#requestLoanForm, #rightPanel").should(
      "contain.text",
      "Loan amount is required."
    );
  });

  it("validates that a down payment is required", () => {
    cy.contains("a", "Request Loan").click();
    cy.get("#amount").type("1000");
    cy.get('input[value="Apply Now"]').click();

    cy.get("#requestLoanForm, #rightPanel").should(
      "contain.text",
      "Down payment is required."
    );
  });
});
