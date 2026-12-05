/* Catálogo de servicios 1x1. */
async function addCatalogItem(key) {
      const r = await uiForm("Nuevo servicio o paquete", [
        { name: "name", label: "Nombre del servicio o paquete" },
        { name: "price", label: "Precio en MXN", value: "2500", type: "number" },
        { name: "desc", label: "Descripción breve", value: "Incluye entrega digital" }
      ]);
      if (!r || !r.name.trim()) return;
      const name = r.name;
      const price = parseFloat(r.price) || 0;
      const desc = r.desc || "";
      AppState.data.quoteConfig[key].push({
        id: "cat-" + Date.now(),
        name: name.trim(),
        priceMXN: price,
        desc: desc.trim()
      });
      saveStorage();
      render();
    }
    async function editCatalogItem(key, id) {
      const item = (AppState.data.quoteConfig[key] || []).find(x => x.id === id);
      if (!item) return;
      const r = await uiForm("Editar servicio o paquete", [
        { name: "name", label: "Nombre", value: item.name },
        { name: "price", label: "Precio MXN", value: item.priceMXN, type: "number" },
        { name: "desc", label: "Descripción", value: item.desc }
      ]);
      if (!r) return;
      const name = r.name;
      const price = parseFloat(r.price);
      const desc = r.desc;
      if (name.trim()) item.name = name.trim();
      if (!Number.isNaN(price)) item.priceMXN = price;
      if (desc !== null) item.desc = desc.trim();
      saveStorage();
      render();
    }
    function deleteCatalogItem(key, id) {
      AppState.data.quoteConfig[key] = (AppState.data.quoteConfig[key] || []).filter(x => x.id !== id);
      saveStorage();
      render();
    }
