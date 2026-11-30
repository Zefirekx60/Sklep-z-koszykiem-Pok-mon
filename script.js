
$(function() {

    $(".filtr-btn").on("click", function(){
        let kat = $(this).data("kategoria");

        $(".filtr-btn").removeClass("btn-primary").addClass("btn-outline-primary");
        $(this).removeClass("btn-outline-primary").addClass("btn-primary");

        if(kat === "all"){
            $(".produkt").fadeIn(200);
        } else{
            $(".produkt").not('[data-kategoria="' + kat + '"]').fadeOut(150);
            $(".produkt[data-kategoria='" + kat + "']").fadeIn(200);
        }
    });

    










});