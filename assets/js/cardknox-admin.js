/*
 Copyright © 2018 Cardknox Development Inc. All rights reserved.

 This program is free software: you can redistribute it and/or modify
 it under the terms of the GNU General Public License as published by
 the Free Software Foundation, either version 3 of the License, or
 (at your option) any later version.

 This program is distributed in the hope that it will be useful,
 but WITHOUT ANY WARRANTY; without even the implied warranty of
 MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 GNU General Public License for more details.

 You should have received a copy of the GNU General Public License
 along with this program.  If not, see <http://www.gnu.org/licenses/>.
 */
jQuery(function ($) {
  "use strict";

  /**
   * Object to handle Cardknox admin functions.
   */
  const wc_cardknox_admin = {
    getSecretKey: function () {
      return $("#woocommerce_cardknox_transaction_key").val();
    },

    /**
     * Initialize.
     */
    init: function () {
      $("input#woocommerce_cardknox_capture")
        .change(function () {
          if ($(this).is(":checked")) {
            $("#woocommerce_cardknox_auth_only_order_status")
              .closest("tr")
              .hide();
          } else {
            $("#woocommerce_cardknox_auth_only_order_status")
              .closest("tr")
              .show();
          }
        })
        .change();

      this.initPasswordToggle();
    },

    /**
     * Add show/hide toggle for the Transaction Key field (WP login-style eye icon).
     */
    initPasswordToggle: function () {
      const $input = $("#woocommerce_cardknox_transaction_key");
      const messages =
        (typeof wc_cardknox_admin_params !== "undefined" &&
          wc_cardknox_admin_params.localized_messages) ||
        {};
      const showPasswordLabel = messages.show_password || "Show password";
      const hidePasswordLabel = messages.hide_password || "Hide password";

      if (!$input.length || $input.parent().hasClass("cardknox-password-wrap")) {
        return;
      }

      $input.wrap('<span class="cardknox-password-wrap"></span>');

      const $toggle = $(
        '<button type="button" class="button button-secondary cardknox-password-toggle">' +
          '<span class="dashicons dashicons-visibility" aria-hidden="true"></span>' +
          "</button>"
      );
      $toggle.attr("aria-label", showPasswordLabel);

      $input.after($toggle);

      const savedMask = $input.attr("data-cardknox-mask") || "";
      let showingSavedMask =
        $input.attr("data-cardknox-saved-mask") === "1" && savedMask !== "";

      const setToggleState = function (showPlain) {
        $toggle
          .find(".dashicons")
          .toggleClass("dashicons-visibility", !showPlain)
          .toggleClass("dashicons-hidden", showPlain);
        $toggle.attr(
          "aria-label",
          showPlain ? hidePasswordLabel : showPasswordLabel
        );
      };

      const restoreSavedMask = function () {
        if (!savedMask) {
          return;
        }

        $input.val(savedMask);
        $input.attr("type", "password");
        showingSavedMask = true;
        setToggleState(false);
      };

      $input.on("focus", function () {
        if (showingSavedMask) {
          $input.val("");
          showingSavedMask = false;
          $input.attr("type", "password");
          setToggleState(false);
        }
      });

      $input.on("input", function () {
        if ($input.val() !== savedMask) {
          showingSavedMask = false;
        }
      });

      $input.on("blur", function () {
        if (savedMask && $.trim($input.val()) === "") {
          restoreSavedMask();
        }
      });

      $toggle.on("click", function (e) {
        e.preventDefault();
        const showPlain = $input.attr("type") === "password";
        $input.attr("type", showPlain ? "text" : "password");
        setToggleState(showPlain);
      });
    },
  };

  wc_cardknox_admin.init();
});

jQuery(document).ready(function ($) {
  // Target the first select box
  let select1 = $("#woocommerce_cardknox_applicable_countries");
  // Target the second select box
  let select2 = $("#woocommerce_cardknox_specific_countries");
  // Disable the second select box initially
  if (select1.val() == 0) {
    select2.prop("disabled", true);
  } else {
    select2.prop("disabled", false);
  }
  // Enable or disable the second select box based on the value of the first select box
  select1.on("change", function () {
    if (select1.val() == 0) {
      select2.prop("disabled", true);
    } else {
      select2.prop("disabled", false);
    }
  });

  $('tr[data-gateway_id="cardknox-applepay"]').hide();
  $('tr[data-gateway_id="cardknox-googlepay"]').hide();
  $('tr[data-gateway_id="cardknox-ach"]').hide();

  $("#wc-master-gateway-tabs .nav-tab").click(function (e) {
    e.preventDefault();
    $("#wc-master-gateway-tabs .nav-tab").removeClass("nav-tab-active");
    $(this).addClass("nav-tab-active");
    $(".panel").hide();
    $($(this).attr("href")).show();
  });
  $(".panel").hide();
  $(".panel:first").show();
});
