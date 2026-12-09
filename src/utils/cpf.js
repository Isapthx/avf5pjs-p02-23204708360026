(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CpfUtils = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  /**
   * Remove todos os caracteres não numéricos de um CPF.
   * @param {unknown} valor
   * @returns {string}
   */
  function limparCpf(valor) {
    if (typeof valor !== 'string') {
      return '';
    }
    return valor.replace(/\D/g, '');
  }

  /**
   * Formata um CPF de 11 dígitos no padrão 000.000.000-00.
   * @param {unknown} valor
   * @returns {string}
   */
  function formatarCpf(valor) {
    const digitos = limparCpf(valor);
    if (digitos.length !== 11) {
      return typeof valor === 'string' ? valor : '';
    }
    return digitos.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }

  /**
   * Calcula um dígito verificador do CPF usando módulo 11.
   * @param {string} digitos
   * @param {number} pesoInicial
   * @returns {number}
   */
  function calcularDigitoVerificador(digitos, pesoInicial) {
    const quantidade = pesoInicial - 1;
    let soma = 0;

    for (let i = 0; i < quantidade; i += 1) {
      soma += Number(digitos[i]) * (pesoInicial - i);
    }

    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  }

  /**
   * Valida um CPF pelos dígitos verificadores e recusa sequências repetidas.
   * Aceita CPF com ou sem máscara.
   * @param {unknown} valor
   * @returns {boolean}
   */
  function validarCpf(valor) {
    const digitos = limparCpf(valor);

    if (digitos.length !== 11) {
      return false;
    }

    if (/^(\d)\1{10}$/.test(digitos)) {
      return false;
    }

    const primeiroDigito = calcularDigitoVerificador(digitos, 10);
    if (primeiroDigito !== Number(digitos[9])) {
      return false;
    }

    const segundoDigito = calcularDigitoVerificador(digitos, 11);
    return segundoDigito === Number(digitos[10]);
  }

  return {
    limparCpf,
    formatarCpf,
    validarCpf,
  };
}));
