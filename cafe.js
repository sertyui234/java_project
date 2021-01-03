var jsonStringListOfFood = '{ "items" : [ '                    +
    '{ "name": "black-coffee",              "price": "5" },'   +
    '{ "name": "iced-black-coffee",         "price": "5.50" },'+
    '{ "name": "Violet-Drink",              "price": "6.50" },'+
    '{ "name": "chai-latte",                "price": "7.50" },'+
    '{ "name": "Caffè-latte",               "price": "7.50" },'+
    '{ "name": "Iced-Caffè-Latte",          "price": "8.50" },'+
    '{ "name": "Irish-Cream-Cold-Brew", "price": "10.50" },'   +
    '{ "name": "Iced-Caffè-Mocha",          "price": "9.50" } '+
    '] }';

$(document).ready(function(){
    var jsonObjectListOfFood = JSON.parse(jsonStringListOfFood);

    var jsonObjectList = jsonObjectListOfFood.items;
    for (i = 0; i < jsonObjectList.length; i++) {
        var object = jsonObjectList[i];

        // add card for object
        var itemName = object.name;
        var itemPrice = object.price;

        var newCard = getCardElement(itemName, itemPrice);
        $('#food-items').append(newCard);
    }

    $("#search-bar").on("keyup", filterCards);

    $("#food-items .card").hover(addHighlight, removeHighlight);

    $('#food-items .card .fa-minus-square').click(removeCartItem);
    $('#food-items .card .fa-plus-square').click(addCartItem)

    $('.checkout #checkout-btn').click(checkoutCart);

});

function getCardElement(itemName, itemPrice) {
    var newCard =   '<div class="card bg-light">'           +
                    '<div class="card-body text-center">'   +
                    '<h2 class="card-text">'                +
                    itemName                                +
                    '</h2>'                                 +
                    '<img src="img/Item-'                   +
                    itemName                                +
                    '.jpeg">'                                +
                    '<h5> $'                                +
                    itemPrice                               +
                    '</h5>'                                 +
                    '<div class="cart-buttons">'            +
                    '<i class="fas fa-minus-square fa-2x"> </i>'      +
                    '<span class="qty"> Qty:'               +
                    '<span class="qty-value"> 0 </span>'    +
                    '</span>'                               +
                    '<i class="fas fa-plus-square fa-2x"></i>'        +
                    '</div>'                                +
                    '</div>'                                +
                    '</div>';
    return newCard;
}

function filterCards() {
    var searchTerm = $(this).val().toLowerCase();


    $("#food-items .card").each(function() {
        var cardContent = $(this).text().toLowerCase();
        var searchMatch = cardContent.indexOf(searchTerm) > -1
        $(this).toggle(searchMatch); // show if match, hide if not matched
        var cardContent = $(this).find('h2.card-text').text().toLowerCase();
    });
}

/* Hover */
function addHighlight() {
    $(this).removeClass("bg-light")
    $(this).addClass("text-white bg-info");
}

function removeHighlight() {
    $(this).removeClass("text-white bg-info")
    $(this).addClass("bg-light")
}

function addCartItem() {
    var quantityHolder = $(this).parent('.cart-buttons').find('.qty-value').first();

    var currentQty = parseInt(quantityHolder.text());
    var newQty = currentQty +1;
    quantityHolder.html(newQty);
}

function removeCartItem() {
    var quantityHolder = $(this).parent('.cart-buttons').find('.qty-value').first();

    var currentQty = parseInt(quantityHolder.text());
    console.log(currentQty);
    var newQty = Math.max(currentQty -1, 0)
    quantityHolder.html(newQty);
}

function checkoutCart() {
    var receipt = {};
    receipt["totalCost"] = 0;

    var foodItemsContainer = $(this).parents('body').find('#food-items');
    foodItemsContainer.find('.card').each(function() {
        var itemName = $(this).find('h2.card-text').text();

        var itemPriceString = $(this).find('h5').text().replace("$", "");
        var itemPriceInt = parseInt(itemPriceString);

        var itemQtyString = $(this).find('.qty-value').text();
        var itemQtyInt = parseInt(itemQtyString);

        var itemCost = itemPriceInt * itemQtyInt;
        
        if (itemCost > 0) {
            receipt[itemName] = itemQtyString;
            receipt["totalCost"] += itemCost;
        }

    });

    console.log(receipt);

    var message = "Confirm and proceed to payment";
    message += "\n Total cost: " + receipt["totalCost"];

    for (var itemName in receipt) {
        // iterate throught attributes of receipt
        if (itemName == "totalCost"){
            continue;
        }

        var itemQtyString = receipt[itemName];
        message += "\n" + itemQtyString + "x   " + itemName;
    }

    var response = confirm(message);

    if (response == true) {
        // direct to payment
        console.log("Proceeding to payment");
        sessionStorage.setItem("totalCost", receipt["totalCost"]);
        window.location.replace("payment.html");
    }
}

$(document).ready(function() {
    // retrieve value from sessionStorage
    var paymentAmt = sessionStorage.getItem("totalCost");

    // set value in html element
    $("#amt-value").html(paymentAmt);

    paypal.Buttons(
    {
        create0rder: function(data,actions){
            return actions.order.create({
                purchase_units: [{
                    amount: {
                    value: paymentAmt,
                    }
                }]
            });
        },
        onApprove: function(data, actions) {
            // This function captures the funds from the transactions.
            return actions.order.capture().then(function(details) {
                //This function shows a transaction success message to your buyer
                alert('Transaction completed by'
                    + details.player.name.given_name);
                window.location.replace("index.html");
            });
        }
    }
     ).render('#paypal.btn');
});