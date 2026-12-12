// Pruebas funcionales de extremo a extremo (opcional).
// Requiere: API (npm start en /server) y cliente (npm run dev en /client) en ejecución.
describe('Gestión de eventos', () => {
  const titulo = `Evento Cypress ${Date.now()}`;

  it('registra, busca y elimina un evento', () => {
    cy.visit('/eventos/nuevo');
    cy.get('#titulo').type(titulo);
    cy.get('#tipo').select('Taller');
    cy.get('#fecha').type('2027-09-10');
    cy.get('#hora').type('11:00');
    cy.get('#lugar').type('Aula Cypress');
    cy.get('#cupo').type('15');
    cy.contains('button', 'Registrar evento').click();

    cy.url().should('include', '/eventos');
    cy.get('#search-input').type(titulo);
    cy.contains('h3', titulo).should('be.visible');

    cy.get(`button[aria-label="Eliminar ${titulo}"]`).click();
    cy.get('[role="dialog"]').contains('button', 'Sí, eliminar').click();
    cy.contains(titulo).should('not.exist');
  });

  it('muestra errores de validación en el formulario', () => {
    cy.visit('/eventos/nuevo');
    cy.contains('button', 'Registrar evento').click();
    cy.contains('El título es obligatorio').should('be.visible');
  });
});

describe('Inscripción de participantes', () => {
  it('inscribe a un participante en el primer evento', () => {
    cy.visit('/eventos');
    cy.contains('a', 'Ver detalle').first().click();
    cy.get('#participante-select').then(($s) => {
      const opcion = $s.find('option').eq(1);
      if (opcion.length) {
        cy.wrap($s).select(opcion.val());
        cy.contains('button', 'Inscribir').click();
        cy.contains('Cancelar inscripción').should('exist');
      }
    });
  });
});
