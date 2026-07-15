describe("User Registration", () => {
  it("registers a new customer successfully", () => {
    cy.generateUser().then((user) => {
      cy.registerNewUser(user);

      // Successful registration auto-logs the user in and shows a welcome message
      cy.get("#rightPanel").should(
        "contain.text",
        "Your account was created successfully. You are now logged in."
      );
      cy.get("#leftPanel").should("contain.text", user.username);

      // Persist credentials so later specs (login, transfers, history) can reuse this account
      cy.writeFile("cypress/fixtures/user.json", user);

      // Registration auto-creates a primary CHECKING account - capture its id
      // so downstream specs (transfers, bill pay, history) don't have to guess.
      cy.visit("/overview.htm");
      cy.get("#accountTable tbody tr")
        .first()
        .find("td a")
        .first()
        .invoke("text")
        .then((primaryAccountId) => {
          cy.writeFile("cypress/fixtures/accounts.json", {
            primary: primaryAccountId.trim()
          });
        });
    });

    cy.logout();
  });

  it("shows validation errors when required fields are missing", () => {
    cy.visit("/register.htm");
    cy.get('input[value="Register"]').click();

    cy.get("#customerForm").should("contain.text", "First name is required.");
    cy.get("#customerForm").should("contain.text", "Last name is required.");
    cy.get("#customerForm").should("contain.text", "Username is required.");
  });

  it("rejects registration when username is already taken", () => {
    cy.readFile("cypress/fixtures/user.json").then((existingUser) => {
      const duplicate = { ...existingUser };
      cy.registerNewUser(duplicate);
      cy.get("#rightPanel").should(
        "contain.text",
        "This username already exists."
      );
    });
  });
});
