$(function(){

    $(".filtr-btn").on("click", function () {
        let kat = $(this).data("kategoria");

        $(".filtr-btn").removeClass("btn-primary").addClass("btn-outline-primary");
        $(this).removeClass("btn-outline-primary").addClass("btn-primary");

        if (kat === "all") {
            $(".produkt").fadeIn(200);
        } else {
            $(".produkt").not('[data-kategoria="' + kat + '"]').fadeOut(150);
            $(".produkt[data-kategoria='" + kat + "']").fadeIn(200);
        }
    });

    let koszyk = [];
    let rabat = 0;

    function aktualizujLicznik(){
        let licznik = 0;
        for(let i = 0; i < koszyk.length; i++){
            licznik += koszyk[i].ilosc;
        }
        $("#koszyk-licznik").text(licznik);
    }

    function wyswietlKoszyk() {
        if(koszyk.length === 0){
            $("#koszyk-lista").html('<p class="text-center text-muted py-3 m-0">Koszyk jest pusty</p>');
            aktualizujSume();
            return;
        }

        let html = "";
        for(let i = 0; i < koszyk.length; i++){
            if(koszyk[i].kategoria === "eventy" && koszyk[i].ilosc > 1){
                koszyk[i].ilosc = 1;
            }//Aby na eventy móc się zapisać tylko raz:)

            let item = koszyk[i];
            let wartosc = (item.cena * item.ilosc).toFixed(2);

            html += `
                <div class="border-bottom pb-2 mb-2" data-index="${i}">
                    <div class="fw-bold small">${item.nazwa}</div>
                    <div class="small text-secondary">${item.cena.toFixed(2)} zł x ${item.ilosc} = <strong>${wartosc} zł</strong></div>
                    <div class="mt-1">
                        <button type="button" class="btn btn-sm btn-outline-secondary minus-btn">-</button>
                        <button type="button" class="btn btn-sm btn-outline-secondary plus-btn">+</button>
                        <button type="button" class="btn btn-sm btn-outline-danger usun-btn">Usuń</button>
                    </div>
                </div>
            `;
        }
        $("#koszyk-lista").html(html);
        aktualizujSume();
    }

    function aktualizujSume(){

        let sumaProduktow = 0;

        $.each(koszyk, function(i, item){
            sumaProduktow += item.cena * item.ilosc;
        });

        let znizka = sumaProduktow * rabat;
        let poRabacie = sumaProduktow - znizka;

        let dostawa = 0;
        if(poRabacie === 0){
            dostawa = 0;
            $("#darmowa-dostawa-info").text("Do darmowej dostawy brakuje 200.00 zł");
        }else if(poRabacie >= 200){
            dostawa = 0;
            $("#darmowa-dostawa-info").text("Masz darmową dostawę!");
        }else{
            dostawa = 15;
            let brakuje = 200 - poRabacie;
            $("#darmowa-dostawa-info").text("Do darmowej dostawy brakuje " + brakuje.toFixed(2) + " zł");
        }
        let sumaKoncowa = poRabacie + dostawa;

        $("#wartosc-produktow").text(sumaProduktow.toFixed(2) + " zł");
        $("#suma").text(sumaKoncowa.toFixed(2) + " zł");
        $("#dostawa").text(dostawa.toFixed(2) + " zł");

        if(koszyk.length === 0){
            $("#zamow-btn").prop("disabled", true);
        }else{
            $("#zamow-btn").prop("disabled", false);
        }

    }

    $("#zamow-btn").click(function(){
        if(koszyk.length === 0){
            return;
        }

        let podsumowanie = "Podsumowanie zamówienia: \n";
        for(let i = 0; i < koszyk.length; i++){
            let item = koszyk[i];
            let wartosc = (item.cena * item.ilosc).toFixed(2);
            podsumowanie += item.nazwa + " (" + item.ilosc +" szt.) - " + wartosc+ " zł. ";
        }

        podsumowanie += " \nWartość produktów: " + $("#wartosc-produktow").text();
        podsumowanie += " \nDostawa: " + $("#dostawa").text();
        podsumowanie += "\nSuma do zapłaty: "+ $("#suma").text();

        alert(podsumowanie);

        koszyk = [];
        rabat = 0;
        $("#kod-input").val("");
        $("#kod-info").text("");

        aktualizujLicznik();
        wyswietlKoszyk();
    });

    $("#kod-btn").click(function(){

        let kod = $("#kod-input").val().trim();

        if(kod === ""){
            rabat = 0;
            $("#kod-info").text("Wpisz kod rabatowy!").css("color", "red");
        }else if(kod === "DeltaReign26"){
            rabat = 0.10;
            $("#kod-info").text("Zastosowano kod 'DeltaReign26' (10% zniżki)!").css("color", "green");
        }else{
            rabat = 0;
            $("#kod-info").text("Nie ma takiego kodu rabatowego, spróbuj ponownie!").css("color", "red");
        }
        aktualizujSume();
    });

    $(".produkt .btn").on("click", function () {
        let karta = $(this).closest(".produkt");
        let nazwa = karta.data("nazwa");
        let cena = parseFloat(karta.data("cena"));
        let kategoria = karta.data("kategoria");

        let istniejacy = null;
        for(let i = 0; i < koszyk.length; i++){
            if(koszyk[i].nazwa === nazwa){
                istniejacy = koszyk[i];
                break;
            }
        }

        if(istniejacy){
            istniejacy.ilosc += 1;
        }else{
            koszyk.push({
                nazwa: nazwa,
                cena: cena,
                kategoria: kategoria,
                ilosc: 1
            });
        }
        aktualizujLicznik();
        wyswietlKoszyk();
    });

    $("#koszyk-lista").on("click", ".plus-btn", function () {
        let i = $(this).closest("[data-index]").data("index");
        koszyk[i].ilosc++;
        aktualizujLicznik();
        wyswietlKoszyk();
    });

    $("#koszyk-lista").on("click", ".minus-btn", function () {
        let i = $(this).closest("[data-index]").data("index");
        koszyk[i].ilosc--;
        if(koszyk[i].ilosc <= 0){
            koszyk.splice(i, 1);
        }
        aktualizujLicznik();
        wyswietlKoszyk();
    });

    $("#koszyk-lista").on("click", ".usun-btn", function () {
        let i = $(this).closest("[data-index]").data("index");
        koszyk.splice(i, 1);
        aktualizujLicznik();
        wyswietlKoszyk();
    });

});