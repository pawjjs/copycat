const Enum = (keywords) => {
	const obj = {};
	keywords.forEach((w) => {
		obj[w.toUpperCase()] = w;
	});
	return Object.freeze(obj);
};

export { Enum };
