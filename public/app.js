(function () {
  const form = document.getElementById('form-paciente');
  const alerta = document.getElementById('mensagem-alerta');
  const corpoTabela = document.getElementById('corpo-tabela-pacientes');
  const contador = document.getElementById('contador-pacientes');
  const btnSalvar = document.getElementById('btn-salvar');

  const campos = {
    nome: document.getElementById('nome'),
    cpf: document.getElementById('cpf'),
    data_nascimento: document.getElementById('data_nascimento'),
    telefone: document.getElementById('telefone'),
    cep: document.getElementById('cep'),
    logradouro: document.getElementById('logradouro'),
    numero: document.getElementById('numero'),
    complemento: document.getElementById('complemento'),
    bairro: document.getElementById('bairro'),
    cidade: document.getElementById('cidade'),
    uf: document.getElementById('uf'),
  };

  const cpfStatus = document.getElementById('cpf-status');
  const cepStatus = document.getElementById('cep-status');

  function exibirAlerta(tipo, texto) {
    alerta.textContent = texto;
    alerta.className = `alerta ${tipo}`;
  }

  function ocultarAlerta() {
    alerta.textContent = '';
    alerta.className = 'alerta oculto';
  }

  function definirStatus(elemento, texto, tipo = '') {
    elemento.textContent = texto;
    elemento.className = tipo ? `dica ${tipo}` : 'dica';
  }

  function aplicarMascaraCpf(valor) {
    const d = valor.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 3) return d;
    if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
    if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
  }

  function aplicarMascaraCep(valor) {
    const d = valor.replace(/\D/g, '').slice(0, 8);
    if (d.length <= 5) return d;
    return `${d.slice(0, 5)}-${d.slice(5)}`;
  }

  function aplicarMascaraTelefone(valor) {
    const d = valor.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }

  function formatarCep(cep) {
    const d = String(cep || '').replace(/\D/g, '');
    return d.length === 8 ? `${d.slice(0, 5)}-${d.slice(5)}` : cep;
  }

  function formatarDataBr(dataIso) {
    if (!dataIso || !dataIso.includes('-')) return dataIso || '';
    const [ano, mes, dia] = dataIso.split('-');
    return `${dia}/${mes}/${ano}`;
  }

  function limparCamposEnderecoAutomaticos() {
    campos.logradouro.value = '';
    campos.bairro.value = '';
    campos.cidade.value = '';
    campos.uf.value = '';
  }

  campos.cpf.addEventListener('input', () => {
    campos.cpf.value = aplicarMascaraCpf(campos.cpf.value);
    campos.cpf.classList.remove('invalido');
    definirStatus(cpfStatus, '');
  });

  campos.cpf.addEventListener('blur', () => {
    const valor = campos.cpf.value.trim();
    if (!valor) {
      definirStatus(cpfStatus, '');
      campos.cpf.classList.remove('invalido');
      return;
    }

    if (window.CpfUtils.validarCpf(valor)) {
      campos.cpf.classList.remove('invalido');
      definirStatus(cpfStatus, 'CPF válido.', 'sucesso');
    } else {
      campos.cpf.classList.add('invalido');
      definirStatus(cpfStatus, 'CPF inválido.', 'erro');
    }
  });

  campos.telefone.addEventListener('input', () => {
    campos.telefone.value = aplicarMascaraTelefone(campos.telefone.value);
  });

  campos.cep.addEventListener('input', () => {
    campos.cep.value = aplicarMascaraCep(campos.cep.value);
    definirStatus(cepStatus, '');
  });

  campos.uf.addEventListener('input', () => {
    campos.uf.value = campos.uf.value.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 2);
  });

  campos.cep.addEventListener('blur', async () => {
    const cepLimpo = campos.cep.value.replace(/\D/g, '');

    if (!cepLimpo) {
      definirStatus(cepStatus, '');
      return;
    }

    if (cepLimpo.length !== 8) {
      definirStatus(cepStatus, 'CEP deve conter 8 dígitos.', 'erro');
      return;
    }

    definirStatus(cepStatus, 'Buscando endereço...');

    try {
      const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      if (!resposta.ok) {
        throw new Error('Falha ao consultar o ViaCEP.');
      }

      const dados = await resposta.json();

      if (dados.erro === true || dados.erro === 'true' || dados.error === true) {
        limparCamposEnderecoAutomaticos();
        definirStatus(cepStatus, 'CEP não encontrado. Apague e digite novamente.', 'erro');
        return;
      }

      campos.logradouro.value = dados.logradouro || '';
      campos.bairro.value = dados.bairro || '';
      campos.cidade.value = dados.localidade || '';
      campos.uf.value = (dados.uf || '').toUpperCase();

      definirStatus(cepStatus, 'Endereço preenchido automaticamente.', 'sucesso');
      campos.numero.focus();
    } catch (_err) {
      definirStatus(cepStatus, 'Não foi possível consultar o CEP. Preencha manualmente.', 'erro');
    }
  });

  function criarCelula(texto) {
    const td = document.createElement('td');
    td.textContent = texto;
    return td;
  }

  function renderizarPacientes(pacientes) {
    corpoTabela.innerHTML = '';

    const total = pacientes.length;
    contador.textContent = total === 1 ? '1 paciente' : `${total} pacientes`;

    if (total === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 6;
      td.className = 'vazio';
      td.textContent = 'Nenhum paciente cadastrado até o momento.';
      tr.appendChild(td);
      corpoTabela.appendChild(tr);
      return;
    }

    pacientes.forEach((p) => {
      const tr = document.createElement('tr');

      const complementoParte = p.complemento ? `, ${p.complemento}` : '';
      const endereco = `${p.logradouro}, ${p.numero}${complementoParte} - ${p.bairro} (CEP ${formatarCep(p.cep)})`;

      tr.appendChild(criarCelula(p.nome));
      tr.appendChild(criarCelula(window.CpfUtils.formatarCpf(p.cpf)));
      tr.appendChild(criarCelula(formatarDataBr(p.data_nascimento)));
      tr.appendChild(criarCelula(p.telefone));
      tr.appendChild(criarCelula(endereco));
      tr.appendChild(criarCelula(`${p.cidade}/${p.uf}`));

      corpoTabela.appendChild(tr);
    });
  }

  async function carregarPacientes() {
    try {
      const resposta = await fetch('/api/pacientes');
      if (!resposta.ok) {
        throw new Error('Erro ao carregar pacientes.');
      }
      const dados = await resposta.json();
      renderizarPacientes(dados.pacientes || []);
    } catch (_err) {
      corpoTabela.innerHTML = '';
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 6;
      td.className = 'vazio';
      td.textContent = 'Não foi possível carregar a lista de pacientes.';
      tr.appendChild(td);
      corpoTabela.appendChild(tr);
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    ocultarAlerta();

    if (!window.CpfUtils.validarCpf(campos.cpf.value)) {
      campos.cpf.classList.add('invalido');
      definirStatus(cpfStatus, 'CPF inválido.', 'erro');
      exibirAlerta('erro', 'CPF inválido. Verifique os dígitos verificadores e evite sequências repetidas.');
      campos.cpf.focus();
      return;
    }

    const payload = {
      nome: campos.nome.value.trim(),
      cpf: campos.cpf.value.trim(),
      data_nascimento: campos.data_nascimento.value,
      telefone: campos.telefone.value.trim(),
      cep: campos.cep.value.trim(),
      logradouro: campos.logradouro.value.trim(),
      numero: campos.numero.value.trim(),
      complemento: campos.complemento.value.trim(),
      bairro: campos.bairro.value.trim(),
      cidade: campos.cidade.value.trim(),
      uf: campos.uf.value.trim().toUpperCase(),
    };

    btnSalvar.disabled = true;

    try {
      const resposta = await fetch('/api/pacientes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        exibirAlerta('erro', dados.erro || 'Não foi possível cadastrar o paciente.');
        if (resposta.status === 409) {
          campos.cpf.classList.add('invalido');
          definirStatus(cpfStatus, 'CPF já cadastrado.', 'erro');
          campos.cpf.focus();
        }
        return;
      }

      form.reset();
      campos.cpf.classList.remove('invalido');
      definirStatus(cpfStatus, '');
      definirStatus(cepStatus, '');
      exibirAlerta('sucesso', dados.mensagem || 'Paciente cadastrado com sucesso.');
      await carregarPacientes();
    } catch (_err) {
      exibirAlerta('erro', 'Erro de comunicação com o servidor. Tente novamente.');
    } finally {
      btnSalvar.disabled = false;
    }
  });

  form.addEventListener('reset', () => {
    ocultarAlerta();
    campos.cpf.classList.remove('invalido');
    definirStatus(cpfStatus, '');
    definirStatus(cepStatus, '');
  });

  carregarPacientes();
})();
