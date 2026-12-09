const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { validarCpf, formatarCpf, limparCpf } = require('../src/utils/cpf');

describe('Validação pura de CPF', () => {
  it('deve aceitar CPF válido sem máscara', () => {
    assert.equal(validarCpf('52998224725'), true);
    assert.equal(validarCpf('11144477735'), true);
    assert.equal(validarCpf('00000000191'), true);
  });

  it('deve aceitar CPF válido com máscara', () => {
    assert.equal(validarCpf('529.982.247-25'), true);
    assert.equal(validarCpf('111.444.777-35'), true);
  });

  it('deve recusar CPF inválido (dígitos verificadores ou tamanho incorreto)', () => {
    assert.equal(validarCpf('52998224720'), false);
    assert.equal(validarCpf('529.982.247-99'), false);
    assert.equal(validarCpf('123456789'), false);
    assert.equal(validarCpf('123456789012'), false);
    assert.equal(validarCpf('abcdefghijk'), false);
  });

  it('deve recusar sequências com dígitos repetidos (com e sem máscara)', () => {
    const repetidos = [
      '00000000000',
      '111.111.111-11',
      '22222222222',
      '333.333.333-33',
      '44444444444',
      '555.555.555-55',
      '66666666666',
      '777.777.777-77',
      '88888888888',
      '999.999.999-99',
    ];

    for (const cpf of repetidos) {
      assert.equal(validarCpf(cpf), false, `Esperado false para ${cpf}`);
    }
  });

  it('deve recusar CPF vazio, nulo ou indefinido', () => {
    assert.equal(validarCpf(''), false);
    assert.equal(validarCpf('   '), false);
    assert.equal(validarCpf(null), false);
    assert.equal(validarCpf(undefined), false);
  });

  it('deve limpar e formatar CPF corretamente', () => {
    assert.equal(limparCpf('529.982.247-25'), '52998224725');
    assert.equal(formatarCpf('52998224725'), '529.982.247-25');
  });
});
