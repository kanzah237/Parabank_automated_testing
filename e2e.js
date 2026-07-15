describe("Authentication Guard & Session Behavior", () => {
  let user;

  before(() => {
    cy.readFile("cypress/fixtures/user.json").then((u) => (user = u));
  });

  it("redirects to the login/home page when visiting Accounts Overview while logged out", () => {
    cy.clearCookies();
    cy.visit("/overview.htm");
    // ParaBank redirects unauthenticated overview requests back to index.htm
    cy.url().should("include", "index.htm");
    cy.get('input[name="username"]').should("be.visible");
  });

  it("redirects to the login/home page when visiting Transfer Funds while logged out", () => {
    cy.clearCookies();
    cy.visit("/transfer.htm");
    cy.url().should("include", "index.htm");
  });

  it("keeps the session active across page navigations after login", () => {
    cy.login(user.username, user.password);
    cy.url().should("include", "overview.htm");

    cy.contains("a", "Transfer Funds").click();
    cy.url().should("include", "transfer.htm");
    cy.get("#leftPanel").should("contain.text", user.username);

    cy.contains("a", "Accounts Overview").click();
    cy.url().should("include", "overview.htm");
    cy.get("#leftPanel").should("contain.text", user.username);
  });

  it("ends the session on logout and blocks further protected access", () => {
    cy.login(user.username, user.password);
    cy.logout();
    cy.url().should("include", "index.htm");

    cy.visit("/overview.htm");
    cy.url().should("include", "index.htm");
    cy.get('input[name="username"]').should("be.visible");
  });
});
