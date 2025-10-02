// Application Selectra Commercial Checklist
// Gestion des services payants AXA et OFFSET avec cases Proposé/Souscrit

class SelectraCommercialChecklist {
    constructor() {
        // Données des services selon les spécifications
        this.servicesData = {
            axa: {
                label: "AXA Assistance",
                price: "6,99€",
                plans: [
                    { id: "axa-6.99", label: "6,99€ Assistance unique", price: "6,99€" }
                ]
            },
            offset: {
                label: "Offset Carbone", 
                plans: [
                    { id: "offset-2.99", label: "2,99€ / 2,24t", price: "2,99€" },
                    { id: "offset-3.99", label: "3,99€ / 2,98t", price: "3,99€" },
                    { id: "offset-4.99", label: "4,99€ / 3,59t", price: "4,99€" },
                    { id: "offset-5.99", label: "5,99€ / 4,49t", price: "5,99€" },
                    { id: "offset-7.50", label: "7,50€ / 5,4t", price: "7,50€" },
                    { id: "offset-14.99", label: "14,99€ / 11,34t", price: "14,99€" }
                ]
            },
            mcp: {
                label: "Mon Conseiller Perso",
                plans: [
                    { id: "mcp-eco", label: "ECO - 6€/mois", price: "6€" },
                    { id: "mcp-assistance", label: "ASSISTANCE+ - 14€/mois", price: "14€" }
                ]
            }
        };

        // État de l'application
        this.state = {
            proposed: {},
            subscribed: {},
            selectedPlans: {},
            currentModal: null,
            currentService: null
        };

        // Configuration des objectifs
        this.objectives = {
            totalServices: 2, // AXA + Offset (services prioritaires)
            minSubscribed: 1
        };

        this.init();
    }

    init() {
        console.log('🚀 Initialisation Selectra Commercial Checklist');
        this.setupEventListeners();
        this.updateCounters();
        this.updateObjectiveStatus();
        console.log('✅ Application initialisée - Services prioritaires: AXA et OFFSET');
    }

    setupEventListeners() {
        // Gestionnaire pour les cases à cocher "Proposé"
        document.addEventListener('change', (e) => {
            if (e.target.classList.contains('propose-checkbox')) {
                this.handleProposeChange(e.target);
            }
            
            if (e.target.classList.contains('souscrit-checkbox')) {
                this.handleSouscritChange(e.target);
            }
        });

        // Gestionnaire pour les sélections de plans dans le modal
        document.addEventListener('change', (e) => {
            if (e.target.name === 'plan-selection') {
                this.handlePlanSelection(e.target);
            }
        });

        // Gestionnaire pour la fermeture du modal avec Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closePlanModal();
            }
        });

        console.log('✅ Event listeners configurés');
    }

    handleProposeChange(checkbox) {
        const service = checkbox.dataset.service;
        const isChecked = checkbox.checked;
        
        console.log(`📋 Service ${service} ${isChecked ? 'proposé' : 'non proposé'}`);
        
        this.state.proposed[service] = isChecked;
        
        // Mettre à jour l'état visuel du service
        const serviceItem = checkbox.closest('.service-item');
        if (serviceItem) {
            if (isChecked) {
                serviceItem.classList.add('proposed');
            } else {
                serviceItem.classList.remove('proposed');
                // Si on décoche "Proposé", décocher aussi "Souscrit"
                this.resetSubscription(service);
            }
        }
        
        // Gérer l'activation de la case "Souscrit"
        const souscritCheckbox = document.getElementById(`${service}-souscrit`);
        if (souscritCheckbox) {
            souscritCheckbox.disabled = !isChecked;
            
            if (isChecked) {
                souscritCheckbox.parentElement.classList.remove('disabled');
            } else {
                souscritCheckbox.parentElement.classList.add('disabled');
            }
        }

        // Si on propose le service, ouvrir le modal de sélection de forfait
        if (isChecked && this.servicesData[service]) {
            setTimeout(() => {
                this.showPlanModal(service);
            }, 200);
        }

        this.updateCounters();
        this.updateObjectiveStatus();
    }

    handleSouscritChange(checkbox) {
        const service = checkbox.dataset.service;
        const isChecked = checkbox.checked;
        
        console.log(`✅ Service ${service} ${isChecked ? 'souscrit' : 'non souscrit'}`);
        
        this.state.subscribed[service] = isChecked;
        
        // Mettre à jour l'état visuel du service
        const serviceItem = checkbox.closest('.service-item');
        if (serviceItem) {
            if (isChecked) {
                serviceItem.classList.add('subscribed');
            } else {
                serviceItem.classList.remove('subscribed');
            }
        }

        this.updateCounters();
        this.updateObjectiveStatus();
    }

    resetSubscription(service) {
        // Décocher la case souscrit
        const souscritCheckbox = document.getElementById(`${service}-souscrit`);
        if (souscritCheckbox) {
            souscritCheckbox.checked = false;
            this.state.subscribed[service] = false;
        }

        // Supprimer le plan sélectionné
        delete this.state.selectedPlans[service];
        const planDisplay = document.getElementById(`${service}-selected-plan`);
        if (planDisplay) {
            planDisplay.textContent = '';
        }

        // Retirer l'état visuel "subscribed"
        const serviceItem = document.querySelector(`.service-item[data-service="${service}"]`);
        if (serviceItem) {
            serviceItem.classList.remove('subscribed');
        }

        console.log(`🔄 Réinitialisation souscription ${service}`);
    }

    showPlanModal(service) {
        if (!this.servicesData[service]) return;

        const modal = document.getElementById('plan-modal');
        const modalTitle = document.getElementById('modal-title');
        const planOptions = document.getElementById('plan-options');
        
        if (!modal || !modalTitle || !planOptions) return;

        this.state.currentService = service;
        
        // Configurer le titre
        modalTitle.textContent = `Sélection forfait - ${this.servicesData[service].label}`;
        
        // Générer les options de plans
        planOptions.innerHTML = '';
        
        this.servicesData[service].plans.forEach((plan, index) => {
            const optionDiv = document.createElement('div');
            optionDiv.className = 'plan-option';
            optionDiv.innerHTML = `
                <label style="display: flex; align-items: center; width: 100%; cursor: pointer;">
                    <input type="radio" name="plan-selection" value="${plan.id}" ${index === 0 ? 'checked' : ''}>
                    <span class="plan-label">${plan.label}</span>
                    <span class="plan-price">${plan.price}</span>
                </label>
            `;
            
            planOptions.appendChild(optionDiv);
        });

        // Sélectionner automatiquement le premier plan
        this.state.selectedPlans[service] = this.servicesData[service].plans[0];

        // Afficher le modal
        modal.classList.remove('hidden');
        
        console.log(`💰 Modal forfait ouvert pour ${service}`);
    }

    handlePlanSelection(radio) {
        const planId = radio.value;
        const service = this.state.currentService;
        
        if (!service) return;

        // Trouver le plan sélectionné
        const selectedPlan = this.servicesData[service].plans.find(plan => plan.id === planId);
        
        if (selectedPlan) {
            this.state.selectedPlans[service] = selectedPlan;
            console.log(`🎯 Plan sélectionné pour ${service}:`, selectedPlan);
        }

        // Mettre à jour l'affichage visuel des options
        document.querySelectorAll('.plan-option').forEach(option => {
            option.classList.remove('selected');
        });
        
        radio.closest('.plan-option').classList.add('selected');
    }

    confirmPlan() {
        const service = this.state.currentService;
        const selectedPlan = this.state.selectedPlans[service];
        
        if (!service || !selectedPlan) {
            console.warn('⚠️ Aucun plan sélectionné');
            return;
        }

        // Afficher le plan sélectionné à côté de la case "Souscrit"
        const planDisplay = document.getElementById(`${service}-selected-plan`);
        if (planDisplay) {
            planDisplay.textContent = `(${selectedPlan.price})`;
        }

        // Fermer le modal
        this.closePlanModal();
        
        console.log(`✅ Plan confirmé pour ${service}: ${selectedPlan.label}`);
    }

    closePlanModal() {
        const modal = document.getElementById('plan-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
        
        this.state.currentModal = null;
        this.state.currentService = null;
        
        console.log('❌ Modal fermé');
    }

    updateCounters() {
        // Compter les services proposés et souscrits
        const proposedCount = Object.values(this.state.proposed).filter(Boolean).length;
        const subscribedCount = Object.values(this.state.subscribed).filter(Boolean).length;
        
        // Compter seulement AXA et OFFSET pour les services prioritaires
        const prioritySubscribed = ['axa', 'offset'].filter(service => this.state.subscribed[service]).length;
        
        // Mettre à jour les affichages
        const proposedCountEl = document.getElementById('proposed-count');
        const subscribedCountEl = document.getElementById('subscribed-count');
        const subscribedSummaryEl = document.getElementById('subscribed-summary');
        
        if (proposedCountEl) {
            proposedCountEl.textContent = proposedCount;
        }
        
        if (subscribedCountEl) {
            subscribedCountEl.textContent = prioritySubscribed;
        }
        
        if (subscribedSummaryEl) {
            subscribedSummaryEl.textContent = `${prioritySubscribed}/${this.objectives.totalServices}`;
        }

        // Mettre à jour le badge dans le header
        const counterBadge = document.querySelector('.counter-badge');
        if (counterBadge) {
            if (prioritySubscribed >= this.objectives.minSubscribed) {
                counterBadge.classList.add('objective-met');
            } else {
                counterBadge.classList.remove('objective-met');
            }
        }

        console.log(`📊 Compteurs: ${proposedCount} proposés, ${prioritySubscribed} souscrits (prioritaires)`);
    }

    updateObjectiveStatus() {
        const prioritySubscribed = ['axa', 'offset'].filter(service => this.state.subscribed[service]).length;
        const objectiveStatus = document.getElementById('objective-status');
        
        if (!objectiveStatus) return;
        
        const isObjectiveMet = prioritySubscribed >= this.objectives.minSubscribed;
        
        if (isObjectiveMet) {
            objectiveStatus.classList.add('achieved');
            objectiveStatus.innerHTML = '<span class="status-text">🎉 Objectif atteint !</span>';
        } else {
            objectiveStatus.classList.remove('achieved');
            const remaining = this.objectives.minSubscribed - prioritySubscribed;
            objectiveStatus.innerHTML = `<span class="status-text">🎯 ${remaining} service(s) manquant(s)</span>`;
        }
        
        // Mettre à jour le texte d'indication
        const progressText = document.getElementById('progress-text');
        if (progressText) {
            if (isObjectiveMet) {
                progressText.textContent = '✅ Objectif minimum atteint';
                progressText.style.color = 'var(--color-success)';
            } else {
                progressText.textContent = 'Minimum 1 service recommandé';
                progressText.style.color = 'var(--color-text-secondary)';
            }
        }

        console.log(`🎯 Objectif ${isObjectiveMet ? 'ATTEINT' : 'NON ATTEINT'} (${prioritySubscribed}/${this.objectives.minSubscribed})`);
    }

    // Méthode pour obtenir un résumé de l'état actuel
    getSummary() {
        const summary = {
            proposed: Object.keys(this.state.proposed).filter(key => this.state.proposed[key]),
            subscribed: Object.keys(this.state.subscribed).filter(key => this.state.subscribed[key]),
            selectedPlans: this.state.selectedPlans,
            objectiveMet: ['axa', 'offset'].filter(service => this.state.subscribed[service]).length >= this.objectives.minSubscribed
        };
        
        console.log('📋 Résumé état actuel:', summary);
        return summary;
    }

    // Méthode pour réinitialiser l'application
    reset() {
        // Réinitialiser l'état
        this.state = {
            proposed: {},
            subscribed: {},
            selectedPlans: {},
            currentModal: null,
            currentService: null
        };

        // Décocher toutes les cases
        document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = false;
            checkbox.disabled = checkbox.classList.contains('souscrit-checkbox');
        });

        // Supprimer les plans affichés
        document.querySelectorAll('.selected-plan').forEach(planEl => {
            planEl.textContent = '';
        });

        // Retirer les classes d'état
        document.querySelectorAll('.service-item').forEach(item => {
            item.classList.remove('proposed', 'subscribed');
        });

        // Réactiver les cases "Souscrit" désactivées
        document.querySelectorAll('.souscrit-checkbox').forEach(checkbox => {
            checkbox.parentElement.classList.add('disabled');
        });

        // Fermer le modal si ouvert
        this.closePlanModal();

        // Mettre à jour les affichages
        this.updateCounters();
        this.updateObjectiveStatus();

        console.log('🔄 Application réinitialisée');
    }
}

// Fonctions globales pour les interactions
function closePlanModal() {
    if (window.commercialApp) {
        window.commercialApp.closePlanModal();
    }
}

function confirmPlan() {
    if (window.commercialApp) {
        window.commercialApp.confirmPlan();
    }
}

// Fonction pour obtenir le résumé (pour intégration externe)
function getCommercialSummary() {
    if (window.commercialApp) {
        return window.commercialApp.getSummary();
    }
    return null;
}

// Fonction pour réinitialiser (pour intégration externe)  
function resetCommercialApp() {
    if (window.commercialApp) {
        window.commercialApp.reset();
    }
}

// Initialisation de l'application
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Démarrage Selectra Commercial Checklist...');
    
    try {
        // Initialiser l'application
        window.commercialApp = new SelectraCommercialChecklist();
        
        // Exposer les fonctions utilitaires
        window.getCommercialSummary = getCommercialSummary;
        window.resetCommercialApp = resetCommercialApp;
        
        console.log('✅ Application Selectra Commercial prête');
        console.log('🎯 Services prioritaires: AXA (6,99€) et OFFSET (6 paliers disponibles)');
        console.log('📋 Workflow: Proposé → Sélection forfait → Souscrit activé');
        console.log('🏆 Objectif: Minimum 1 service souscrit sur les 2 prioritaires');
        
    } catch (error) {
        console.error('❌ Erreur lors de l\'initialisation:', error);
    }
});

// Gestion des erreurs globales
window.addEventListener('error', function(e) {
    console.error('❌ Erreur JavaScript:', e.error);
});

window.addEventListener('unhandledrejection', function(e) {
    console.error('❌ Promesse rejetée:', e.reason);
});