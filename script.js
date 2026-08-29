document.addEventListener('DOMContentLoaded', () => {
    const formulario = document.getElementById('formulario');
    const enderecos = document.getElementById('enderecos');
    const STORAGE_KEY = 'enderecosTabela';

    if (!formulario || !enderecos) {
        return;
    }

    window.formulario = formulario;

    function salvarTabela() {
        const linhas = Array.from(enderecos.querySelectorAll('tr')).map((linha) => ({
            cep: linha.children[0]?.textContent.trim() || '',
            rua: linha.children[1]?.textContent.trim() || '',
            bairro: linha.children[2]?.textContent.trim() || '',
            cidade: linha.children[3]?.textContent.trim() || '',
            uf: linha.children[4]?.textContent.trim() || '',
            numero: linha.children[5]?.textContent.trim() || '',
            complemento: linha.children[6]?.textContent.trim() || ''
        }));

        localStorage.setItem(STORAGE_KEY, JSON.stringify(linhas));
    }

    function renderTabela(dados) {
        enderecos.innerHTML = dados.map((item) => `
            <tr>
                <td>${item.cep}</td>
                <td>${item.rua}</td>
                <td>${item.bairro}</td>
                <td>${item.cidade}</td>
                <td>${item.uf}</td>
                <td>${item.numero}</td>
                <td>${item.complemento}</td>
            </tr>
        `).join('');
    }

    function carregarTabela() {
        const dadosSalvos = localStorage.getItem(STORAGE_KEY);

        if (!dadosSalvos) {
            return;
        }

        try {
            const dados = JSON.parse(dadosSalvos);
            if (Array.isArray(dados) && dados.length > 0) {
                renderTabela(dados);
            }
        } catch (error) {
            console.error('Erro ao carregar tabela do localStorage:', error);
        }
    }

    function meu_callback(conteudo) {
        if (!("erro" in conteudo)) {
            document.getElementById('rua').value = conteudo.logradouro;
            document.getElementById('bairro').value = conteudo.bairro;
            document.getElementById('cidade').value = conteudo.localidade;
            document.getElementById('uf').value = conteudo.uf;
        } else {
            formulario.reset();
            alert("CEP não encontrado.");
        }
    }

    function pesquisacep(valor) {
        var cep = valor.replace(/\D/g, '');

        if (cep !== "") {
            var validacep = /^[0-9]{8}$/;

            if (validacep.test(cep)) {
                document.getElementById('rua').value = "...";
                document.getElementById('bairro').value = "...";
                document.getElementById('cidade').value = "...";
                document.getElementById('uf').value = "...";

                var script = document.createElement('script');
                script.src = 'https://viacep.com.br/ws/' + cep + '/json/?callback=meu_callback';
                document.body.appendChild(script);
            } else {
                formulario.reset();
                alert("Formato de CEP inválido.");
            }
        } else {
            formulario.reset();
        }
    }

    window.pesquisacep = pesquisacep;
    window.meu_callback = meu_callback;

    formulario.addEventListener('submit', (e) => {
        e.preventDefault();

        if (formulario.cep.value === '' || formulario.numero.value === '') {
            alert('Preencha os campos obrigatórios');
            return;
        }

        enderecos.innerHTML += `
            <tr>
                <td>${formulario.cep.value}</td>
                <td>${formulario.rua.value}</td>
                <td>${formulario.bairro.value}</td>
                <td>${formulario.cidade.value}</td>
                <td>${formulario.uf.value}</td>
                <td>${formulario.numero.value}</td>
                <td>${formulario.complemento.value}</td>
            </tr>
        `;

        salvarTabela();
        formulario.reset();
        formulario.classList.add('oculto');
    });

    function exportarCSV() {
        const linhas = Array.from(enderecos.querySelectorAll('tr'));

        if (linhas.length === 0) {
            alert('Não há dados para exportar.');
            return;
        }

        const headers = ['CEP', 'Rua', 'Bairro', 'Cidade', 'Estado', 'Número', 'Complemento'];
        const csvRows = [headers.join(';')];

        linhas.forEach((linha) => {
            const cells = Array.from(linha.children).map((celula) => {
                const valor = celula.textContent.trim().replace(/"/g, '""');
                return `"${valor}"`;
            });
            csvRows.push(cells.join(';'));
        });

        const csvContent = csvRows.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.setAttribute('download', 'enderecos.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    function limpar() {
        enderecos.innerHTML = '';
        localStorage.removeItem(STORAGE_KEY);
    }

    window.limpar = limpar;
    window.exportarCSV = exportarCSV;
    carregarTabela();
});

