describe("User Login", () => {
  // Note: this spec depends on cypress/fixtures/user.json, which is created
  // by 01-registration.cy.js. Run the registration spec first (the suite
  // runs specs in alphabetical/file order by default via `cypress run`).

  it("logs in successfully with valid credentials", () => {
    cy.readFile("cypress/fixtures/user.json").then((user) => {
      cy.login(user.username, user.password);

      cy.url().should("include", "overview.htm");
      cy.get("h1.title").should("contain.text", "Accounts Overview");
      cy.get("#leftPanel").should("contain.text", user.username);
    });
  });

  it("rejects login with an incorrect password", () => {
    cy.readFile("cypress/fixtures/user.json").then((user) => {
      cy.login(user.username, "WrongPassword123!");

      cy.get("#rightPanel").should(
        "contain.text",
        "The username and password could not be verified."
      );
      cy.url().should("include", "index.htm");
    });
  });

  it("rejects login with a non-existent username", () => {
    cy.login("nonexistent_user_xyz_00000", "SomePassword123!");

    cy.get("#rightPanel").should(
      "contain.text",
      "The username and password could not be verified."
    );
  });

  it("logs out successfully and returns to the login page", () => {
    cy.readFile("cypress/fixtures/user.json").then((user) => {
      cy.login(user.username, user.password);
      cy.url().should("include", "overview.htm");

      cy.logout();
      cy.url().should("include", "index.htm");
      cy.get('input[name="username"]').should("be.visible");
    });
  });
});
