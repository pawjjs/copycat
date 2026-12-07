const Enum = (keywords) => {
	const obj = {};
	keywords.forEach((w) => {
		obj[w.toUpperCase()] = w.toUpperCase();
	});
	return Object.freeze(obj);
};

export { Enum };
