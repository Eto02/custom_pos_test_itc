{
    "name": "Custom POS",
    "version": "16.0.1.0.0",
    "depends": ['point_of_sale'],
    'assets': {
        'point_of_sale.assets': [
            'custom_pos/static/src/xml/custom_pos_inherit.xml',
            'custom_pos/static/src/js/custom_pos_inherit.js',
            'custom_pos/static/src/js/custom_pos_merge_line.js',
        ]
        
    },
    "installable":True
}