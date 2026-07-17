function max_production_value(product_recipes, stock) {
    const recipeMap = {};
    const values = {};
    const inDegree = {};
    const allItems = new Set();

    // 1. Parse recipes
    for (const recipe of product_recipes) {
        const parts = recipe.trim().split(/\s+/);
        const productId = parts[0];
        const value = parseInt(parts[1], 10);
        const components = parts.slice(2);

        recipeMap[productId] = components;
        values[productId] = value;
        allItems.add(productId);
        
        if (!(productId in inDegree)) {
            inDegree[productId] = 0;
        }

        for (const comp of components) {
            allItems.add(comp);
            inDegree[comp] = (inDegree[comp] || 0) + 1;
        }
    }

    // Base goods have a value of 0
    for (const item of stock) {
        allItems.add(item);
    }
    for (const item of allItems) {
        if (!(item in values)) {
            values[item] = 0;
        }
        if (!(item in inDegree)) {
            inDegree[item] = 0;
        }
    }

    // 2. Topological Sort (Kahn's Algorithm)
    const queue = [];
    for (const item in inDegree) {
        if (inDegree[item] === 0) {
            queue.push(item);
        }
    }

    const topoOrder = [];
    while (queue.length > 0) {
        const curr = queue.shift();
        topoOrder.push(curr);

        if (recipeMap[curr]) {
            for (const comp of recipeMap[curr]) {
                inDegree[comp]--;
                if (inDegree[comp] === 0) {
                    queue.push(comp);
                }
            }
        }
    }

    // 3. Initialize inventory counts from stock
    const counts = {};
    for (const item of allItems) {
        counts[item] = 0;
    }
    for (const item of stock) {
        counts[item]++;
    }

    const built = {};
    for (const item of allItems) {
        built[item] = 0;
    }

    // 4. Bottom-Up Construction (Go forward through topoOrder: components -> products)
    // Reverse the topoOrder list so components come first
    const bottomUpOrder = [...topoOrder].reverse();

    for (const item of bottomUpOrder) {
        if (recipeMap[item]) {
            const comps = recipeMap[item];
            
            // Count component requirements
            const compRequirements = {};
            for (const c of comps) {
                compRequirements[c] = (compRequirements[c] || 0) + 1;
            }

            // Find maximum possible units we can build
            let maxCanBuild = Infinity;
            for (const c in compRequirements) {
                maxCanBuild = Math.min(maxCanBuild, Math.floor((counts[c] || 0) / compRequirements[c]));
            }

            if (maxCanBuild > 0 && maxCanBuild !== Infinity) {
                built[item] = maxCanBuild;
                counts[item] += maxCanBuild;
                for (const c in compRequirements) {
                    counts[c] -= maxCanBuild * compRequirements[c];
                }
            }
        }
    }

    // 5. Top-Down Decomposition (Go backward: products -> components)
    for (const item of topoOrder) {
        if (recipeMap[item] && built[item] > 0) {
            const comps = recipeMap[item];
            
            // Calculate total value of direct components
            let componentsValue = 0;
            for (const c of comps) {
                componentsValue += values[c];
            }

            // If components are worth more than the product, dissolve the built items
            if (componentsValue > values[item]) {
                const qtyToDecompose = built[item];
                counts[item] -= qtyToDecompose;
                
                for (const c of comps) {
                    counts[c] += qtyToDecompose;
                }
            }
        }
    }

    // 6. Calculate total maximum value
    let totalValue = 0;
    for (const item in counts) {
        totalValue += counts[item] * values[item];
    }

    return totalValue;
}