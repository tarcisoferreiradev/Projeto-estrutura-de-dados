#include <iostream>  // Inclui a biblioteca de entrada e saída padrão
#include <cstring>   // Inclui a biblioteca para manipulação de strings C

struct Aresta {             // Define a estrutura de uma aresta (conexão)
    int destino_id;         // ID do nó de destino da aresta
    double peso;            // Peso (distância) da aresta
};

struct ListaAdjacencia {    // Estrutura que guarda as arestas de um nó
    Aresta arestas[50];     // Array fixo com capacidade para 50 arestas
    int total_arestas;      // Contador de arestas adicionadas ao nó
};

struct Grafo {              // Estrutura principal que armazena todo o grafo
    ListaAdjacencia nos[100]; // Array de listas (uma para cada nó)
    char nomes[100][50];      // Matriz que armazena os nomes das cidades
    int total_nos;            // Contador de nós ativos no grafo
};

bool comparar_strings(const char* str1, const char* str2) { // Função para checar igualdade de nomes
    int i = 0;              // Inicializa índice
    while (str1[i] != '\0' && str2[i] != '\0') { // Enquanto não chegar no fim de ambas
        if (str1[i] != str2[i]) return false;    // Se um caractere diferir, retorna falso
        i++;                // Incrementa índice
    }
    return str1[i] == str2[i]; // Retorna verdadeiro se ambas acabarem ao mesmo tempo
}

void copiar_string(char* destino, const char* origem) { // Copia uma string para outra
    int i = 0;              // Inicializa índice
    while (origem[i] != '\0' && i < 49) { // Loop até o fim da string original ou limite
        destino[i] = origem[i]; // Copia caractere por caractere
        i++;                // Incrementa índice
    }
    destino[i] = '\0';      // Garante que a string destino seja finalizada
}

void inicializar_grafo(Grafo* g) { // Prepara o grafo para uso
    g->total_nos = 0;       // Define contador de nós como zero
    for (int i = 0; i < 100; i++) { // Loop para limpar todas as listas de arestas
        g->nos[i].total_arestas = 0; // Zera o contador de arestas de cada nó
    }
}

int obter_ou_criar_id(Grafo* g, const char* nome) { // Busca ID ou cria novo nó
    for (int i = 0; i < g->total_nos; i++) { // Percorre nós já existentes
        if (comparar_strings(g->nomes[i], nome)) { // Se o nome já existir
            return i;       // Retorna o ID existente
        }
    }
    if (g->total_nos >= 100) return -1; // Retorna -1 se grafo estiver cheio
    int novo_id = g->total_nos; // Define novo ID pelo contador atual
    copiar_string(g->nomes[novo_id], nome); // Nomeia o novo nó
    g->total_nos++;         // Incrementa o total de nós
    return novo_id;         // Retorna o novo ID criado
}

void adicionar_rota(Grafo* g, const char* origem, const char* destino, double peso) { // Cria conexão
    int id_origem = obter_ou_criar_id(g, origem); // Obtém ID da origem
    int id_destino = obter_ou_criar_id(g, destino); // Obtém ID do destino

    if (id_origem != -1 && id_destino != -1) { // Verifica se IDs são válidos
        int pos_origem = g->nos[id_origem].total_arestas; // Pega posição livre na lista
        g->nos[id_origem].arestas[pos_origem].destino_id = id_destino; // Define destino
        g->nos[id_origem].arestas[pos_origem].peso = peso; // Define peso
        g->nos[id_origem].total_arestas++; // Incrementa contador de arestas

        int pos_destino = g->nos[id_destino].total_arestas; // Mesmo processo para mão dupla
        g->nos[id_destino].arestas[pos_destino].destino_id = id_origem; // Define destino
        g->nos[id_destino].arestas[pos_destino].peso = peso; // Define peso
        g->nos[id_destino].total_arestas++; // Incrementa contador de arestas
    }
}

double calcular_rota_dijkstra(Grafo* g, const char* origem, const char* destino) { // Algoritmo Dijkstra
    int id_origem = obter_ou_criar_id(g, origem); // ID origem
    int id_destino = obter_ou_criar_id(g, destino); // ID destino

    if (id_origem == -1 || id_destino == -1) return -1.0; // Valida nós

    double distancias[100]; // Armazena menor distância encontrada
    bool visitados[100];    // Marca nós já processados

    for (int i = 0; i < g->total_nos; i++) { // Inicializa arrays
        distancias[i] = 999999.0; // Seta distâncias iniciais como infinito
        visitados[i] = false;     // Marca todos como não visitados
    }
    distancias[id_origem] = 0.0; // Distância da origem para si mesma é 0

    for (int i = 0; i < g->total_nos; i++) { // Loop principal do Dijkstra
        double menor_dist = 999999.0; // Auxiliar para encontrar nó mais próximo
        int u = -1;                 // Nó com menor distância
        
        for (int j = 0; j < g->total_nos; j++) { // Busca nó não visitado com menor distância
            if (!visitados[j] && distancias[j] < menor_dist) {
                menor_dist = distancias[j];
                u = j;
            }
        }

        if (u == -1) break;         // Se não houver nó, encerra
        visitados[u] = true;        // Marca nó como visitado
        if (u == id_destino) break; // Se destino alcançado, encerra

        for (int j = 0; j < g->nos[u].total_arestas; j++) { // Relaxa as arestas do nó atual
            int v = g->nos[u].arestas[j].destino_id; // Pega ID do vizinho
            double peso = g->nos[u].arestas[j].peso; // Pega peso da aresta

            if (!visitados[v] && distancias[u] + peso < distancias[v]) { // Se rota melhor encontrada
                distancias[v] = distancias[u] + peso; // Atualiza a menor distância
            }
        }
    }

    return (distancias[id_destino] == 999999.0) ? -1.0 : distancias[id_destino]; // Retorna distância ou -1
}

int main(int argc, char* argv[]) { 
    if (argc < 3) return 1; 

    Grafo meu_grafo;              
    inicializar_grafo(&meu_grafo); 

    adicionar_rota(&meu_grafo, "Recife", "Olinda", 7.0); 
    adicionar_rota(&meu_grafo, "Recife", "Jaboatao dos Guararapes", 14.0);
    adicionar_rota(&meu_grafo, "Recife", "Caruaru", 135.0);
    adicionar_rota(&meu_grafo, "Olinda", "Paulista", 10.0);
    adicionar_rota(&meu_grafo, "Jaboatao dos Guararapes", "Vitoria de Santo Antao", 35.0);
    adicionar_rota(&meu_grafo, "Vitoria de Santo Antao", "Caruaru", 100.0);
    adicionar_rota(&meu_grafo, "Caruaru", "Petrolina", 570.0);
    adicionar_rota(&meu_grafo, "Caruaru", "Garanhuns", 110.0);

    double resultado = calcular_rota_dijkstra(&meu_grafo, argv[1], argv[2]);

    if (resultado >= 0.0) {      
        std::cout << resultado; // Imprime apenas o número para o JS ler
    } else {                    
        std::cout << "ERRO"; 
    }

    return 0;                 
}