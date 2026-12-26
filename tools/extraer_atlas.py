"""Doble clic: copia a paquete_juego/ las figuras del atlas que usa El Residente Miniatura.
Busca en esta carpeta cualquier .zip (p. ej. «Imágenes completas fisiopatología.zip» o figuras_completo.zip)
y también figuras sueltas. No modifica nada más. Luego, en el juego: PARTIDA → 📷 CARGAR IMÁGENES → elige todo paquete_juego."""
import os, re, sys, zipfile, shutil
limpio = lambda n: re.sub(r"_https_t_me_\w*?(\.\w+)$", r"\1", n)
AQUI = os.path.dirname(os.path.abspath(sys.argv[0]))
OUT = os.path.join(AQUI, "paquete_juego")
FIGS = [
 "cap001_introduction_renal_pathology_p33_mononuclear_endocapillary_hypercellularity.webp",
 "cap001_introduction_renal_pathology_p41_pseudothrombi.webp",
 "cap004_minimal_change_disease_p71_foot_process_effacement.webp",
 "cap004_minimal_change_disease_p75_normal_gbm.webp",
 "cap008_focal_segmental_glomerulosclerosis_primary_p87_segmental_glomerulosclerosis.webp",
 "cap008_focal_segmental_glomerulosclerosis_primary_p92_foot_process_effacement.webp",
 "cap010_collapsing_glomerulopathy_p101_reactive_hypercellular_visceral_epithelium.webp",
 "cap010_collapsing_glomerulopathy_p109_tubuloreticular_inclusion_hiv.webp",
 "cap013_membranous_glomerulonephritis_primary_p115_igg.webp",
 "cap013_membranous_glomerulonephritis_primary_p115_subepithelial_deposits_gbm_spikes.webp",
 "cap013_membranous_glomerulonephritis_primary_p115_subepithelial_spikes.webp",
 "cap013_membranous_glomerulonephritis_primary_p119_colocalization_igg4_pla2r.webp",
 "cap016_classification_mpgn_complement_related_p129_type_i_mpgn_2.webp",
 "cap017_dense_deposit_disease_p131_c3_deposition_glomerulus.webp",
 "cap017_dense_deposit_disease_p131_hyperdense_deposits.webp",
 "cap020_iga_nephropathy_p151_amorphous_mesangial_deposits.webp",
 "cap020_iga_nephropathy_p151_mesangial_hypercellularity.webp",
 "cap020_iga_nephropathy_p151_typical_iga_mesangial_deposition.webp",
 "cap020_iga_nephropathy_p158_igan_acute_renal_failure.webp",
 "cap022_systemic_lupus_erythematosus_p171_glomerular_electron_dense_deposits.webp",
 "cap022_systemic_lupus_erythematosus_p177_extensive_wire_loops_class_iv.webp",
 "cap022_systemic_lupus_erythematosus_p177_global_lupus_gn_class_iv.webp",
 "cap022_systemic_lupus_erythematosus_p180_broad_gbm_deposits_class_iii_iv.webp",
 "cap022_systemic_lupus_erythematosus_p182_subepithelial_deposits_tubuloreticular_inclusions.webp",
 "cap026_anti_gbm_glomerulonephritis_p203_cellular_crescents.webp",
 "cap026_anti_gbm_glomerulonephritis_p206_cellular_crescent.webp",
 "cap026_anti_gbm_glomerulonephritis_p208_linear_igg_deposition_gbm_fragmentation.webp",
 "cap029_monoclonal_immunoglobulin_deposition_disease_p219_granular_deposits_along_gbm_kappa_lcdd.webp",
 "cap029_monoclonal_immunoglobulin_deposition_disease_p219_nodular_glomerulosclerosis_kappa_lcdd.webp",
 "cap029_monoclonal_immunoglobulin_deposition_disease_p222_light_chain_restriction_lhcdd.webp",
 "cap034_light_chain_cast_nephropathy_p241_fractured_cast.webp",
 "cap034_light_chain_cast_nephropathy_p241_monoclonal_light_chain_if_staining.webp",
 "cap037_amyloidosis_classification_p255_spicular_amyloid_electron_microscopy.webp",
 "cap037_amyloidosis_classification_p259_apple_green_birefringence_amyloid.webp",
 "cap037_amyloidosis_classification_p259_congo_red_amyloid.webp",
 "cap048_diabetic_nephropathy_p302_kimmelstiel_wilson_nodules.webp",
 "cap048_diabetic_nephropathy_p304_arteriolar_hyalinosis.webp",
 "cap048_diabetic_nephropathy_p304_diffusely_thickened_gbm.webp",
 "cap051_acute_poststreptococcal_glomerulonephritis_p317_hump_deposit.webp",
 "cap051_acute_poststreptococcal_glomerulonephritis_p317_starry_sky_c3.webp",
 "cap051_acute_poststreptococcal_glomerulonephritis_p320_neutrophils_eosinophils_endocapillary_hypercellularity.webp",
 "cap066_alport_syndrome_p375_5_iv_chain_as_vs_normal_kidney.webp",
 "cap066_alport_syndrome_p375_multilamellation_microparticles_gbm.webp",
 "cap081_fabry_disease_p444_myelin_figure_pattern_lipid.webp",
 "cap093_overview_classification_systemic_vasculitides_p485_skin_biopsy_iga_vasculitis.webp",
 "cap094_anca_related_glomerulonephritis_p487_glomerular_necrosis_crescent.webp",
 "cap094_anca_related_glomerulonephritis_p491_segmental_fibrinoid_necrotizing_glomerulonephritis.webp",
 "cap096_granulomatosis_polyangiitis_wegener_p501_stages_crescentic_glomerulonephritis.webp",
 "cap104_introduction_thrombotic_microangiopathies_p541_arteriolar_onion_skinning_changes_tma.webp",
 "cap104_introduction_thrombotic_microangiopathies_p545_chronic_tma_genetic_atypical_hus.webp",
 "cap104_introduction_thrombotic_microangiopathies_p545_glomerular_fibrin_thrombi.webp",
 "cap110_scleroderma_renal_disease_p570_onion_skinning.webp",
 "cap115_hypertensive_renovascular_disease_p590_myointimal_thickening.webp",
 "cap121_atheromatous_emboli_p611_acute_atheroembolus.webp",
 "cap123_differential_diagnosis_acute_interstitial_p617_acute_allergic_interstitial_nephritis_2.webp",
 "cap124_acute_tubular_injury_p626_loss_brush_borders_ati.webp",
 "cap128_papillary_necrosis_p644_neutrophil_casts_acute_pyelonephritis.webp",
 "cap129_myoglobinuria_rhabdomyolysis_hemoglobinuria_p645_ultrastructure_myoglobin_casts.webp",
 "cap135_calcineurin_inhibitor_toxicity_p665_acute_tubular_toxicity.webp",
 "cap152_mucin_1_related_kidney_p721_glomerulosclerosis_tubular_atrophy.webp",
 "cap159_uric_acid_nephropathy_gout_p737_histochemical_stain_uric_acid.webp",
 "cap166_nephrocalcinosis_p757_calcium_phosphate_deposits.webp",
 "cap167_secondary_oxalosis_p759_calcium_oxalate_under_polarization.webp",
 "cap192_polyomavirus_nephritis_p830_polyomavirus_large_t_antigen.webp",
 "cap192_polyomavirus_nephritis_p831_decoy_cells.webp",
 "cap192_polyomavirus_nephritis_p831_viral_cytopathic_effect.webp",
 "cap194_cytomegalovirus_infection_p839_glomerular_cmv.webp",
 "cap205_autosomal_dominant_polycystic_kidney_p881_enlarged_kidney_numerous_cysts.webp",
 "cap224_acute_t_cell_mediated_p971_endothelialitis.webp",
 "cap224_acute_t_cell_mediated_p971_tubulitis_tcmr.webp",
 "cap226_hyperacute_rejection_p983_c4d.webp",
 "cap227_acute_humoral_rejection_p992_peritubular_capillaritis_smoldering_amr.webp",
 "cap228_chronic_antibody_mediated_rejection_p998_glomerulitis_tg.webp",
 "cap247_examination_end_stage_kidney_p1067_end_stage_hydronephrosis.webp"
]
def main():
    os.makedirs(OUT, exist_ok=True)
    faltan = set(FIGS)
    for nombre in os.listdir(AQUI):
        ruta = os.path.join(AQUI, nombre)
        if nombre.lower().endswith(".zip"):
            try:
                with zipfile.ZipFile(ruta) as z:
                    for info in z.infolist():
                        base = limpio(os.path.basename(info.filename))
                        if base in faltan:
                            with z.open(info) as src, open(os.path.join(OUT, base), "wb") as dst: shutil.copyfileobj(src, dst)
                            faltan.discard(base)
            except Exception as e: print("No pude leer", nombre, "→", e)
    for raiz, _, arch in os.walk(AQUI):
        if raiz.startswith(OUT): continue
        for a in arch:
            if limpio(a) in faltan:
                shutil.copy(os.path.join(raiz, a), os.path.join(OUT, limpio(a))); faltan.discard(limpio(a))
    print("Listo:", len(FIGS) - len(faltan), "de", len(FIGS), "figuras en paquete_juego")
    if faltan: print("No encontré:", *sorted(faltan), sep="\n  ")
try: main()
except Exception as e: print("ERROR:", e)
input("Presiona Enter para cerrar…")
