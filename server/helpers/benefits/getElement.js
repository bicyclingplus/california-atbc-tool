import infrastructure from "../../data/infrastructure.json" with { type: "json" };

const getElement = (shortname) => {

	for(let category of infrastructure.categories) {
		for(let element of category.items) {
			if(element.shortname === shortname) {
				return element;
			}
		}
	}

	return null;
}

export default getElement;
