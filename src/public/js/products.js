console.log("Products frontend javascript file");

$(function () {
  // "Add perfume" — formani ochadi
  $("#process-btn").on("click", () => {
    $(".product-form").slideDown(400);
    $("#process-btn").hide();
  });

  // "Cancel" — formani yopadi
  $("#cancel-btn").on("click", () => {
    $(".product-form").slideUp(200);
    $("#process-btn").show();
  });

  // Statusni o'zgartirish
  $(".new-product-status").on("change", async function (e) {
    const id = e.target.id;
    const select = $(`#${id}.new-product-status`);
    const productStatus = select.val();

    try {
      const response = await axios.post(`/admin/product/${id}`, { productStatus: productStatus });
      const result = response.data;
      if (result.data) {
        select.attr("data-status", productStatus).blur();
      } else {
        alert("Couldn't update the status. Try again.");
      }
    } catch (err) {
      console.log(err);
      alert("Couldn't update the status. Try again.");
    }
  });
});

function validateForm() {
  const productBrand = $(".product-brand").val();
  const productName = $(".product-name").val();
  const productPrice = $(".product-price").val();
  const productLeftCount = $(".product-left-count").val();
  const productCollection = $(".product-collection").val();
  const productDesc = $(".product-desc").val();

  if (!productBrand || !productName || !productPrice || !productLeftCount || !productCollection || !productDesc) {
    alert("Fill in brand, name, price, stock and description.");
    return false;
  }
  return true;
}

// Tanlangan rasmni slotda ko'rsatadi
function previewFileHandler(input, order) {
  const file = input.files[0];
  if (!file) return;

  const validImageType = ["image/jpg", "image/jpeg", "image/png"];
  if (!validImageType.includes(file.type)) {
    alert("Only JPG and PNG images are allowed.");
    input.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = function () {
    $(`#image-section-${order}`)
      .attr("src", reader.result)
      .removeClass("!h-8 !w-8 opacity-60");
  };
  reader.readAsDataURL(file);
}
