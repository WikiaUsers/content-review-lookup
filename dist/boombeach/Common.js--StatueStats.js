// Template: StatueStatsForm

$(document).ready(function() {
	    /* === Light mode change === */
    $("<style>")
    .prop("type", "text/css")
    .html(`
        /* White Text */
        #ampOptions,
        #generatorOptions,
        #ampOptionsInner,
        #generatorOptionsInner {
            color: white !important;
        }

        /* Blue (Link like) Text for Show/Hide Trigger */
        .ampOptionsTrigger,
        .generatorOptionsTrigger {
            color: #9CB6D6 !important;
        }
    `)
    .appendTo("head");
	/* Function to round a number to a certain digit. */
	function roundNum(digit, num) {
	    return Math.round((num) * Math.pow(10, digit)) * Math.pow(10, -digit);
	}
    /* Create inputs */
    $("span#bonusInputBHHarness").html('<input type="text" value="0" id="bonusInputBH" class="bonusInput" style="text-align: right; width: 40px;"></input>');
    $("span#bonusInputDBDHarness").html('<input type="text" value="0" id="bonusInputDBD" class="bonusInput" style="text-align: right; width: 40px;"></input>');
    $("span#bonusInputGBEHarness").html('<input type="text" value="0" id="bonusInputGBE" class="bonusInput" style="text-align: right; width: 40px;"></input>');
    $("span#bonusInputRPHarness").html('<input type="text" value="0" id="bonusInputRP" class="bonusInput" style="text-align: right; width: 40px;"></input>');
    $("span#bonusInputRRHarness").html('<input type="text" value="0" id="bonusInputRR" class="bonusInput" style="text-align: right; width: 40px;"></input>');
    $("span#bonusInputTDHarness").html('<input type="text" value="0" id="bonusInputTD" class="bonusInput" style="text-align: right; width: 40px;"></input>');
    $("span#bonusInputTHHarness").html('<input type="text" value="0" id="bonusInputTH" class="bonusInput" style="text-align: right; width: 40px;"></input>');
    $("span#bonusInputHEHarness").html('<input type="text" value="0" id="bonusInputHE" class="bonusInput" style="text-align: right; width: 40px;"></input>');
    $("span#bonusInputRCHarness").html('<input type="text" value="0" id="bonusInputRC" class="bonusInput" style="text-align: right; width: 40px;"></input>');
    $("span#ampOptionsHarness").html('<div id="ampOptions"> <div id="ampOptionsInner"> <div id="numOfAmpsOption"> Number of Damage Amplifiers affecting the Defense: <select name="numOfAmps" id="numOfAmps"> <option value="0">0</option> <option value="1">1</option> <option value="2">2</option> <option value="3">3</option> <option value="4">4</option> <option value="5">5</option> </select> </div> <div id="firstAmpOption" style="display: none;"> <span id="firstAmpFirstWord" style="display: none;">First </span>Damage Amplifier\'s Mark: <select name="firstAmp" id="firstAmp"> <option value="1">1</option> <option value="2">2</option> <option value="3">3</option> </select> </div> <div id="secondAmpOption" style="display: none;"> Second Damage Amplifier\'s Mark: <select name="secondAmp" id="secondAmp"> <option value="1">1</option> <option value="2">2</option> <option value="3">3</option> </select> </div> <div id="thirdAmpOption" style="display: none;"> Third Damage Amplifier\'s Mark: <select name="thirdAmp" id="thirdAmp"> <option value="1">1</option> <option value="2">2</option> <option value="3">3</option> </select> </div> <div id="fourthAmpOption" style="display: none;"> Fourth Damage Amplifier\'s Mark: <select name="fourthAmp" id="fourthAmp"> <option value="1">1</option> <option value="2">2</option> <option value="3">3</option> </select> </div> <div id="fifthAmpOption" style="display: none;"> Fifth Damage Amplifier\'s Mark: <select name="fifthAmp" id="fifthAmp"> <option value="1">1</option> <option value="2">2</option> <option value="3">3</option> </select> </div> </div> </div> <center> <span id="showAmpOptions" class="ampOptionsTrigger">Show Damage Amplifier Options</span> <span id="hideAmpOptions" class="ampOptionsTrigger ampOptionsTriggerHidden">Hide Damage Amplifier Options</span> </center>');
    $("span#generatorOptionsHarness").html('<div id="generatorOptions"> <div id="generatorOptionsInner"> <div id="numOfGeneratorsOption"> Number of Shield Generators on the Base: <select name="numOfGenerators" id="numOfGenerators"> <option value="0">0</option> <option value="1">1</option> <option value="2">2</option> <option value="3">3</option> <option value="4">4</option> <option value="5">5</option> </select> </div> <div id="firstGeneratorOption" style="display: none;"> <span id="firstGeneratorFirstWord" style="display: none;">First </span>Shield Generator\'s Mark: <select name="firstGenerator" id="firstGenerator"> <option value="1">1</option> <option value="2">2</option> <option value="3">3</option> </select> </div> <div id="secondGeneratorOption" style="display: none;"> Second Shield Generator\'s Mark: <select name="secondGenerator" id="secondGenerator"> <option value="1">1</option> <option value="2">2</option> <option value="3">3</option> </select> </div> <div id="thirdGeneratorOption" style="display: none;"> Third Shield Generator\'s Mark: <select name="thirdGenerator" id="thirdGenerator"> <option value="1">1</option> <option value="2">2</option> <option value="3">3</option> </select> </div> <div id="fourthGeneratorOption" style="display: none;"> Fourth Shield Generator\'s Mark: <select name="fourthGenerator" id="fourthGenerator"> <option value="1">1</option> <option value="2">2</option> <option value="3">3</option> </select> </div> <div id="fifthGeneratorOption" style="display: none;"> Fifth Shield Generator\'s Mark: <select name="fifthGenerator" id="fifthGenerator"> <option value="1">1</option> <option value="2">2</option> <option value="3">3</option> </select> </div> </div> </div> <center> <span id="showGeneratorOptions" class="generatorOptionsTrigger">Show Shield Generator Options</span> <span id="hideGeneratorOptions" class="generatorOptionsTrigger generatorOptionsTriggerHidden">Hide Shield Generator Options</span> </center>');
    /* Squad Leader Lt. Julius Mass WIP */
    /*$("span#TalentOptionsHarness").html('<div id="talentOptions"> <div id="talentOptionsInner"> <div id="talentOption"> Talent from Lt. Julius Mass: <select name="talentToggle" id="talentToggle"> <option value="0">NO TALENT</option> <option value="1">TALENT</option> </select> </div> </div> </div>');*/
    /* Squad Leader Lt. Julius Mass */
	$("span#TalentOptionsJuliusMassHarness").html('<div id="juliusMassTalentOptions"> <div id		="juliusMassTalentOptionsInner"> <div id="juliusMassTalentOption"> Talent from Lt. Julius Mass: <select name="juliusMassTalentToggle" id="juliusMassTalentToggle"> <option value="0">NO TALENT</option> <option value="1">TALENT</option> </select> </div> </div> </div>');
	/* Squad Leader Julia Weights */
	$("span#TalentOptionsJuliaWeightsHarness").html(
    '<div id="juliaWeightsTalentOptions"> <div id="juliaWeightsTalentOptionsInner"> <div id="juliaWeightsTalentOption"> Talent from Julia Weights: <select name="juliaWeightsTalentToggle" id="juliaWeightsTalentToggle"> <option value="0">NO TALENT</option> <option value="1">TALENT</option> </select> </div> </div> </div>');
    /* Remove margin from an automatically created p element */
    $("span#ampOptionsHarness").parent("p").css({"margin": "0"});
    /* Get the initial cell values, remove commas, and 
       set the cell's title attribute to its original value. */
   $(".StatueStat").each(function() {
      var initialValue = $(this).text().replace(/,/g, "") * 1;
      $(this).attr("title", initialValue);
   });
   // When Submit button is pressed...
   $("#changeBonusButton").click(function() {
       // Change its text to "Update"
      $("#changeBonusButton").text("Update");
      // Get each input
      var getInputGBE = $("#bonusInputGBE").val() * 1;
      var getInputTH = $("#bonusInputTH").val() * 1;
      var getInputTD = $("#bonusInputTD").val() * 1;
      var getInputBH = $("#bonusInputBH").val() * 1;
      var getInputDBD = $("#bonusInputDBD").val() * 1;
      var getInputRP = $("#bonusInputRP").val() * 1;
      var getInputRR = $("#bonusInputRR").val() * 1;
      var getInputHE = $("#bonusInputHE").val() * 1;
      var getInputRC = Math.min(100, Math.max(0, $("#bonusInputRC").val() * 1 || 0));
      $("#bonusInputRC").val(getInputRC);
      // Do the math and give each cell its new value
      // If cell values change, add styling to them
      $(".GBE").each(function() {
         var cellValueGBE = $(this).attr("title") * 1;
         var calcNewGBE = Math.ceil(roundNum(1,cellValueGBE * (1 + (getInputGBE / 100))));
         $(this).text(calcNewGBE.format("#,##0[.]###"));
        if (calcNewGBE === cellValueGBE) {
            $(".GBE").removeClass("StatModified");
        } else {
            $(".GBE").addClass("StatModified");
        }
      });
    $(".TH").each(function() {
    var cellValueTH = $(this).attr("title") * 1;
    var talentActiveJuliusMass = $("#juliusMassTalentToggle").val() * 1;
    var totalPercentTH = getInputTH;

    // Without Talent
    var calcNewTH = Math.round(cellValueTH * (1 + (totalPercentTH / 100)));

    // With Talent
    if (talentActiveJuliusMass == 1) {
        calcNewTH = Math.round(calcNewTH * 4);
    }

    $(this).text(calcNewTH.format("#,##0[.]###"));

    if ((roundNum(3, calcNewTH)) === (roundNum(3, cellValueTH))) {
        $(".TH").removeClass("StatModified");
    } else {
        $(".TH").addClass("StatModified");
    }

    if (talentActiveJuliusMass == 1) {
        $(".TH").addClass("StatModifiedTalent");
    } else {
        $(".TH").removeClass("StatModifiedTalent");
    }
});
      /*$(".TD").each(function() {
         var cellValueTD = $(this).attr("title") * 1;
         var calcNewTD = roundNum(3, cellValueTD * (1 + (getInputTD / 100)));
         $(this).text(calcNewTD.format("#,##0[.]###"));
        if ((roundNum(3, calcNewTD)) === (roundNum(3, cellValueTD))) {
            $(".TD").removeClass("StatModified");
        } else {
            $(".TD").addClass("StatModified");
        }
      });*/
     /*WIP*/ 
    $(".TD").each(function() {
	var cellValueTD = $(this).attr("title") * 1;
	var talentActiveJuliaWeights = $("#juliaWeightsTalentToggle").val() * 1;
	var totalPercentTD = getInputTD;

    // Without Talent
    var calcNewTD = roundNum(3, cellValueTD * (1 + (totalPercentTD / 100))
    );

	    // With Julia Weights Talent
	    if (talentActiveJuliaWeights == 1) {
	    	calcNewTD = roundNum(3, calcNewTD * 4);
    }

    $(this).text(calcNewTD.format("#,##0[.]###"));

    if (roundNum(3, calcNewTD) === roundNum(3, cellValueTD)) {
        $(".TD").removeClass("StatModified");
    } else {
        $(".TD").addClass("StatModified");
    }

    if (talentActiveJuliaWeights == 1) {
        $(".TD").addClass("StatModifiedTalent");
    } else {
        $(".TD").removeClass("StatModifiedTalent");
    }
});
      $(".BH").each(function() {
        var cellValueBH = $(this).attr("title") * 1;
        var calcBoostedBH = Math.round(cellValueBH * (1 + (getInputBH / 100)));
        var firstGenerator = $("#firstGenerator").val() * 1;
        var secondGenerator = $("#secondGenerator").val() * 1;
        var thirdGenerator = $("#thirdGenerator").val() * 1;
        var fourthGenerator = $("#fourthGenerator").val() * 1;
        var fifthGenerator = $("#fifthGenerator").val() * 1;
        if ($("select#numOfGenerators").val() == 5) {
            var shieldBonusAmount = (calcBoostedBH * ((firstGenerator * 50) / 100)) + (calcBoostedBH * ((secondGenerator * 50) / 100)) + (calcBoostedBH * ((thirdGenerator * 50) / 100)) + (calcBoostedBH * ((fourthGenerator * 50) / 100)) + (calcBoostedBH * ((fifthGenerator * 50) / 100));
        } else if ($("select#numOfGenerators").val() == 4) {
            var shieldBonusAmount = (calcBoostedBH * ((firstGenerator * 50) / 100)) + (calcBoostedBH * ((secondGenerator * 50) / 100)) + (calcBoostedBH * ((thirdGenerator * 50) / 100)) + (calcBoostedBH * ((fourthGenerator * 50) / 100));
        } else if ($("select#numOfGenerators").val() == 3) {
            var shieldBonusAmount = (calcBoostedBH * ((firstGenerator * 50) / 100)) + (calcBoostedBH * ((secondGenerator * 50) / 100)) + (calcBoostedBH * ((thirdGenerator * 50) / 100));
        } else if ($("select#numOfGenerators").val() == 2) {
            var shieldBonusAmount = (calcBoostedBH * ((firstGenerator * 50) / 100)) + (calcBoostedBH * ((secondGenerator * 50) / 100));
        } else if ($("select#numOfGenerators").val() == 1) {
            var shieldBonusAmount = (calcBoostedBH * ((firstGenerator * 50) / 100));
        } else {
            var shieldBonusAmount = 0;
        }
        var calcNewBH = Math.round((cellValueBH * (1 + (getInputBH / 100))) + shieldBonusAmount);
        $(this).text(calcNewBH.format("#,##0[.]###"));
        if (calcNewBH === cellValueBH) {
            $(".BH").removeClass("StatModified");
        } else {
            $(".BH").addClass("StatModified");
        }
        if (shieldBonusAmount > 0) {
            $(".BH").addClass("StatModifiedShield");
        } else {
            $(".BH").removeClass("StatModifiedShield");
        }
      });
      $(".DBD").each(function() {
        var cellValueDBD = $(this).attr("title") * 1;
        var firstAmp = $("#firstAmp").val() * 1;
        var secondAmp = $("#secondAmp").val() * 1;
        var thirdAmp = $("#thirdAmp").val() * 1;
        var fourthAmp = $("#fourthAmp").val() * 1;
        var fifthAmp = $("#fifthAmp").val() * 1;
        if ($("select#numOfAmps").val() == 5) {
            var ampBonusAmount = (cellValueDBD * (((firstAmp * 25) + 25) / 100)) + (cellValueDBD * (((secondAmp * 25) + 25) / 100)) + (cellValueDBD * (((thirdAmp * 25) + 25) / 100)) + (cellValueDBD * (((fourthAmp * 25) + 25) / 100)) + (cellValueDBD * (((fifthAmp * 25) + 25) / 100));
        } else if ($("select#numOfAmps").val() == 4) {
            var ampBonusAmount = (cellValueDBD * (((firstAmp * 25) + 25) / 100)) + (cellValueDBD * (((secondAmp * 25) + 25) / 100)) + (cellValueDBD * (((thirdAmp * 25) + 25) / 100)) + (cellValueDBD * (((fourthAmp * 25) + 25) / 100));
        } else if ($("select#numOfAmps").val() == 3) {
            var ampBonusAmount = (cellValueDBD * (((firstAmp * 25) + 25) / 100)) + (cellValueDBD * (((secondAmp * 25) + 25) / 100)) + (cellValueDBD * (((thirdAmp * 25) + 25) / 100));
        } else if ($("select#numOfAmps").val() == 2) {
            var ampBonusAmount = (cellValueDBD * (((firstAmp * 25) + 25) / 100)) + (cellValueDBD * (((secondAmp * 25) + 25) / 100));
        } else if ($("select#numOfAmps").val() == 1) {
            var ampBonusAmount = (cellValueDBD * (((firstAmp * 25) + 25) / 100));
        } else {
            var ampBonusAmount = 0;
        }
        var calcNewDBD = roundNum(2, (cellValueDBD * (1 + (getInputDBD / 100))) + ampBonusAmount);
        $(this).text(calcNewDBD.format("#,##0[.]###"));
        if (roundNum(3, calcNewDBD) === roundNum(3, cellValueDBD)) {
            $(".DBD").removeClass("StatModified");
        } else {
            $(".DBD").addClass("StatModified");
        }
        if (ampBonusAmount > 0) {
            $(this).addClass("StatModifiedAmp");
        } else {
            $(this).removeClass("StatModifiedAmp");
        }
      });
      $(".RP").each(function() {
         var cellValueRP = $(this).attr("title") * 1;
         var calcNewRP = Math.floor(cellValueRP * (1 + (getInputRP / 100)));
         $(this).text(calcNewRP.format("#,##0[.]###"));
        if (calcNewRP === cellValueRP) {
            $(".RP").removeClass("StatModified");
        } else {
            $(".RP").addClass("StatModified");
        }
      });
      $(".RR").each(function() {
         var cellValueRR = $(this).attr("title") * 1;
         var calcNewRR = Math.round(cellValueRR * (1 + (getInputRR / 100)));
         $(this).text(calcNewRR.format("#,##0[.]###"));
        if (calcNewRR === cellValueRR) {
            $(".RR").removeClass("StatModified");
        } else {
            $(".RR").addClass("StatModified");
        }
      });
      $(".HE").each(function() {
         var cellValueHE = $(this).attr("title") * 1;
         var calcNewHE = roundNum(1,cellValueHE * (1 + (getInputHE / 100)));
         $(this).text(calcNewHE.format("#,##0[.]###"));
        if ((roundNum(3, calcNewHE)) === (roundNum(3, cellValueHE))) {
            $(".HE").removeClass("StatModified");
        } else {
            $(".HE").addClass("StatModified");
        }
      });
      $(".RC").each(function() {
         var cellValueRC = $(this).attr("title") * 1;
         var calcNewRC = Math.ceil(cellValueRC * (1 - (getInputRC / 100)));
         $(this).text(calcNewRC.format("#,##0[.]###"));
         if (calcNewRC === cellValueRC) {
            $(this).removeClass("StatModified");
         } else {
            $(this).addClass("StatModified");
         }
      });
    });
    // Show Damage Amplifier Options/Shield Generator Options toggle
    $(".ampOptionsTrigger").click(function() {
        $(".ampOptionsTrigger").toggleClass("ampOptionsTriggerHidden");
        $("#ampOptions").slideToggle("1000");
    });
    $(".generatorOptionsTrigger").click(function() {
        $(".generatorOptionsTrigger").toggleClass("generatorOptionsTriggerHidden");
        $("#generatorOptions").slideToggle("1000");
    });
    $(".talentOptionsTrigger").click(function() {
        $(".talentOptionsTrigger").toggleClass("talentOptionsTriggerHidden");
        $("#talentOptions").slideToggle("1000");
    });
    /* Show or hide different parts of the Amplifier/Generator options depending on
       the first drop-down's value */
    $("#numOfAmps").change(function() {
    	if ($("select#numOfAmps").val() == 5) {
            $("#firstAmpOption").css("display", "block");
            $("#secondAmpOption").css("display", "block");
            $("#thirdAmpOption").css("display", "block");
            $("#fourthAmpOption").css("display", "block");
            $("#fifthAmpOption").css("display", "block");
            $("#firstAmpFirstWord").css("display", "inline");
        } else if ($("select#numOfAmps").val() == 4) {
            $("#firstAmpOption").css("display", "block");
            $("#secondAmpOption").css("display", "block");
            $("#thirdAmpOption").css("display", "block");
            $("#fourthAmpOption").css("display", "block");
            $("#fifthAmpOption").css("display", "none");
            $("#firstAmpFirstWord").css("display", "inline");
        } else if ($("select#numOfAmps").val() == 3) {
            $("#firstAmpOption").css("display", "block");
            $("#secondAmpOption").css("display", "block");
            $("#thirdAmpOption").css("display", "block");
            $("#fourthAmpOption").css("display", "none");
            $("#fifthAmpOption").css("display", "none");
            $("#firstAmpFirstWord").css("display", "inline");
        } else if ($("select#numOfAmps").val() == 2) {
            $("#firstAmpOption").css("display", "block");
            $("#secondAmpOption").css("display", "block");
            $("#thirdAmpOption").css("display", "none");
            $("#fourthAmpOption").css("display", "none");
            $("#fifthAmpOption").css("display", "none");
            $("#firstAmpFirstWord").css("display", "inline");
        } else if ($("select#numOfAmps").val() == 1) {
            $("#firstAmpOption").css("display", "block");
            $("#secondAmpOption").css("display", "none");
            $("#thirdAmpOption").css("display", "none");
            $("#fourthAmpOption").css("display", "none");
            $("#fifthAmpOption").css("display", "none");
            $("#firstAmpFirstWord").css("display", "none");
        } else {
            $("#firstAmpOption").css("display", "none");
            $("#secondAmpOption").css("display", "none");
            $("#thirdAmpOption").css("display", "none");
            $("#fourthAmpOption").css("display", "none");
            $("#fifthAmpOption").css("display", "none");
            $("#firstAmpFirstWord").css("display", "none");
        }
    });
    $("#numOfGenerators").change(function() {
    	if ($("select#numOfGenerators").val() == 5) {
            $("#firstGeneratorOption").css("display", "block");
            $("#secondGeneratorOption").css("display", "block");
            $("#thirdGeneratorOption").css("display", "block");
            $("#fourthGeneratorOption").css("display", "block");
            $("#fifthGeneratorOption").css("display", "block");
            $("#firstGeneratorFirstWord").css("display", "inline");
        } else if ($("select#numOfGenerators").val() == 4) {
            $("#firstGeneratorOption").css("display", "block");
            $("#secondGeneratorOption").css("display", "block");
            $("#thirdGeneratorOption").css("display", "block");
            $("#fourthGeneratorOption").css("display", "block");
            $("#fifthGeneratorOption").css("display", "none");
            $("#firstGeneratorFirstWord").css("display", "inline");
        } else if ($("select#numOfGenerators").val() == 3) {
            $("#firstGeneratorOption").css("display", "block");
            $("#secondGeneratorOption").css("display", "block");
            $("#thirdGeneratorOption").css("display", "block");
            $("#fourthGeneratorOption").css("display", "none");
            $("#fifthGeneratorOption").css("display", "none");
            $("#firstGeneratorFirstWord").css("display", "inline");
        } else if ($("select#numOfGenerators").val() == 2) {
            $("#firstGeneratorOption").css("display", "block");
            $("#secondGeneratorOption").css("display", "block");
            $("#thirdGeneratorOption").css("display", "none");
            $("#fourthGeneratorOption").css("display", "none");
            $("#fifthGeneratorOption").css("display", "none");
            $("#firstGeneratorFirstWord").css("display", "inline");
        } else if ($("select#numOfGenerators").val() == 1) {
            $("#firstGeneratorOption").css("display", "block");
            $("#secondGeneratorOption").css("display", "none");
            $("#thirdGeneratorOption").css("display", "none");
            $("#fourthGeneratorOption").css("display", "none");
            $("#fifthGeneratorOption").css("display", "none");
            $("#firstGeneratorFirstWord").css("display", "none");
        } else {
            $("#firstGeneratorOption").css("display", "none");
            $("#secondGeneratorOption").css("display", "none");
            $("#thirdGeneratorOption").css("display", "none");
            $("#fourthGeneratorOption").css("display", "none");
            $("#fifthGeneratorOption").css("display", "none");
            $("#firstGeneratorFirstWord").css("display", "none");
        }
    });
    // Reset form when Reset button is clicked
    $("#resetBonusButton").click(function() {
        $(".bonusInput").attr("value", "0");
        $("#changeBonusButton").text("Apply");
        $("#numOfAmps, #numOfGenerators").val("0").change();
        $("#juliusMassTalentToggle, #juliaWeightsTalentToggle").val("0");
        $(".StatueStat").each(function() {
            var returnInitial = $(this).attr("title") * 1;
            $(this).text(returnInitial.format("#,##0[.]###"));
            $(this).removeClass("StatModified");
            $(this).removeClass("StatModifiedAmp");
            $(this).removeClass("StatModifiedShield");
            $(this).removeClass("StatModifiedTalent");
        });
    });
});