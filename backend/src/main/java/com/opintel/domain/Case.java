package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Caso (termo de domínio canônico). "Ticket" é o nome usado na interface.
 *
 * <p>O workflow é opcional: o Helpdesk funciona sem execução de processo. Quando
 * existe, a versão é fixada na abertura e permanece imutável durante a
 * execução. O tipo de ticket é a ponte configurável com Helpdesk, formulário e
 * workflow.</p>
 */
@Entity
@Table(name = "cases")
public class Case extends BaseEntity {

    @Column(name = "workflow_definition_id", length = 64)
    private String workflowDefinitionId;

    @Column(name = "operational_system_id", length = 64)
    private String operationalSystemId;

    @Column(name = "ticket_type_id", length = 64)
    private String ticketTypeId;

    @Column(name = "workflow_version_id", length = 64)
    private String workflowVersionId;

    @Column(name = "workflow_stage_id", length = 64)
    private String workflowStageId;

    @Column(name = "solicitante", nullable = false)
    private String solicitante;

    @Column(name = "equipamento", length = 120)
    private String equipamento;

    @Column(name = "responsavel", length = 120)
    private String responsavel;

    /** Alta, Média, Baixa. */
    @Column(name = "prioridade", nullable = false, length = 32)
    private String prioridade = "Média";

    /** Aberto, Em_tríade, Classificado, Atribuido, Em_execução, Aguardando_acao, Concluido, Cancelado. */
    @Column(name = "status", nullable = false, length = 32)
    private String status = "Aberto";

    @Column(name = "categoria", length = 120)
    private String categoria;

    /** Baixa, Média, Alta. */
    @Column(name = "criticidade", length = 32)
    private String criticidade;

    @Column(name = "prazo")
    private Instant prazo;

    @Column(name = "data_criacao", nullable = false)
    private Instant dataCriacao;

    @Column(name = "data_solucao")
    private Instant dataSolucao;

    @Column(name = "data_fechamento")
    private Instant dataFechamento;

    /** Manual, Automatico, Validacao, Retrabalho. */
    @Column(name = "descricao", length = 500)
    private String descricao;

    @Column(name = "tipo_fechamento", length = 32)
    private String tipoFechamento;

    @Column(name = "form_answers_json", length = 1000000)
    private String formAnswersJson;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "area_id", nullable = true)
    private Area area;

    @Column(name = "rework_count", nullable = false)
    private int reworkCount = 0;

    public String getWorkflowDefinitionId() {
        return workflowDefinitionId;
    }

    public void setWorkflowDefinitionId(String workflowDefinitionId) {
        this.workflowDefinitionId = workflowDefinitionId;
    }

    public String getOperationalSystemId() {
        return operationalSystemId;
    }

    public void setOperationalSystemId(String operationalSystemId) {
        this.operationalSystemId = operationalSystemId;
    }

    public String getTicketTypeId() {
        return ticketTypeId;
    }

    public void setTicketTypeId(String ticketTypeId) {
        this.ticketTypeId = ticketTypeId;
    }

    public String getWorkflowVersionId() {
        return workflowVersionId;
    }

    public void setWorkflowVersionId(String workflowVersionId) {
        this.workflowVersionId = workflowVersionId;
    }

    public String getWorkflowStageId() {
        return workflowStageId;
    }

    public void setWorkflowStageId(String workflowStageId) {
        this.workflowStageId = workflowStageId;
    }

    public String getSolicitante() {
        return solicitante;
    }

    public void setSolicitante(String solicitante) {
        this.solicitante = solicitante;
    }

    public String getEquipamento() {
        return equipamento;
    }

    public void setEquipamento(String equipamento) {
        this.equipamento = equipamento;
    }

    public String getResponsavel() {
        return responsavel;
    }

    public void setResponsavel(String responsavel) {
        this.responsavel = responsavel;
    }

    public String getPrioridade() {
        return prioridade;
    }

    public void setPrioridade(String prioridade) {
        this.prioridade = prioridade;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getCategoria() {
        return categoria;
    }

    public void setCategoria(String categoria) {
        this.categoria = categoria;
    }

    public String getCriticidade() {
        return criticidade;
    }

    public void setCriticidade(String criticidade) {
        this.criticidade = criticidade;
    }

    public Instant getPrazo() {
        return prazo;
    }

    public void setPrazo(Instant prazo) {
        this.prazo = prazo;
    }

    public Instant getDataCriacao() {
        return dataCriacao;
    }

    public void setDataCriacao(Instant dataCriacao) {
        this.dataCriacao = dataCriacao;
    }

    public Instant getDataSolucao() {
        return dataSolucao;
    }

    public void setDataSolucao(Instant dataSolucao) {
        this.dataSolucao = dataSolucao;
    }

    public Instant getDataFechamento() {
        return dataFechamento;
    }

    public void setDataFechamento(Instant dataFechamento) {
        this.dataFechamento = dataFechamento;
    }

    public String getTipoFechamento() {
        return tipoFechamento;
    }

    public void setTipoFechamento(String tipoFechamento) {
        this.tipoFechamento = tipoFechamento;
    }

    public String getFormAnswersJson() {
        return formAnswersJson;
    }

    public void setFormAnswersJson(String formAnswersJson) {
        this.formAnswersJson = formAnswersJson;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public Area getArea() {
        return area;
    }

    public void setArea(Area area) {
        this.area = area;
    }

    public int getReworkCount() {
        return reworkCount;
    }

    public void setReworkCount(int reworkCount) {
        this.reworkCount = reworkCount;
    }
}
